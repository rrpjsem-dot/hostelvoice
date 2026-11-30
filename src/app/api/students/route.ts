import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_TENANT_ID, enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { getServerStore } from '@/lib/serverStore';

/**
 * GET /api/students
 * RBAC Policy (SELECT on students table):
 * - WARDEN & FEE_STAFF (plus operational Incharges) can list students scoped to auth.tenantId.
 * - STUDENT can view their own record scoped to auth.tenantId.
 */
export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  const rbac = enforceRBAC(auth, [
    'WARDEN',
    'FEE_STAFF',
    'MAINTENANCE_INCHARGE',
    'MESS_INCHARGE',
    'CLEANING_INCHARGE',
    'SECURITY_GUARD',
    'STUDENT'
  ]);

  if (!rbac.ok) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
  }

  const store = getServerStore();
  let scopedStudents = store.users.filter(
    u => u.role === 'student' && (u.tenantId || u.tenant_id || DEFAULT_TENANT_ID) === auth.tenantId
  );

  if (auth.normalizedRole === 'STUDENT') {
    scopedStudents = scopedStudents.filter(
      s => s.id === auth.userId || s.loginId.toUpperCase() === auth.loginId.toUpperCase()
    );
  }

  // Strip sensitive password/DOB fields from broad staff responses except where admin/self
  const formatted = scopedStudents.map(stu => {
    const fee = store.fees.find(
      f =>
        (f.tenantId || DEFAULT_TENANT_ID) === auth.tenantId &&
        (f.studentId === stu.id || f.studentLoginId.toUpperCase() === stu.loginId.toUpperCase())
    );
    return {
      id: stu.id,
      tenantId: stu.tenantId || DEFAULT_TENANT_ID,
      loginId: stu.loginId,
      usn: stu.usn || stu.loginId,
      name: stu.name,
      email: stu.email,
      phone: stu.phone,
      gender: stu.gender || 'other',
      branch: stu.branch || stu.course || 'CSE',
      year: stu.year || '2nd Year',
      roomNumber: stu.roomNumber || null,
      block: stu.block || null,
      unitId: stu.unitId || null,
      feeStatus: fee?.status || 'unpaid',
      feePaid: fee?.paidAmount || 0,
      feeDue: fee?.dueAmount ?? (fee ? Math.max(0, fee.totalAmount - fee.paidAmount) : 42500),
      onboardingVerificationStatus: stu.onboardingVerificationStatus || 'verified_active'
    };
  });

  return NextResponse.json({
    success: true,
    tenantId: auth.tenantId,
    count: formatted.length,
    students: formatted
  });
}
