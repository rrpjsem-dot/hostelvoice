import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_TENANT_ID, enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { getServerStore } from '@/lib/serverStore';
import { GoogleDocVerificationForm } from '@/types';

/**
 * GET /api/applications
 * RBAC Policy (SELECT on hostel_applications + students join):
 * - WARDEN and FEE_STAFF (fees_incharge / FEE_STAFF): Read all applications strictly scoped to auth.tenantId.
 * - STUDENT: Read only their own submitted application(s) scoped to auth.tenantId.
 */
export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  const rbac = enforceRBAC(auth, ['WARDEN', 'FEE_STAFF', 'STUDENT']);
  if (!rbac.ok) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
  }

  const store = getServerStore();
  const statusFilter = req.nextUrl.searchParams.get('status');

  // Strict multi-tenant RLS scoping
  let scopedApps = store.applications.filter(
    app => (app.tenantId || app.tenant_id || DEFAULT_TENANT_ID) === auth.tenantId
  );

  // If STUDENT, restrict to their own applications
  if (auth.normalizedRole === 'STUDENT') {
    const cleanId = auth.loginId.replace(/^STU-/i, '').toUpperCase();
    scopedApps = scopedApps.filter(app => {
      const reg = (app.collegeRegisterNumber || '').toUpperCase();
      return (
        app.studentTempId === auth.userId ||
        (cleanId && reg === cleanId) ||
        (auth.loginId && reg === auth.loginId.toUpperCase())
      );
    });
  }

  if (statusFilter && statusFilter !== 'all') {
    scopedApps = scopedApps.filter(app => app.status === statusFilter);
  }

  // Enrich with student & fee verification status (equivalent to SQL JOIN on students & fee_records)
  const enriched = scopedApps.map(app => {
    const regUpper = (app.collegeRegisterNumber || '').toUpperCase();
    const matchedStudent = store.users.find(
      u =>
        (u.tenantId || DEFAULT_TENANT_ID) === auth.tenantId &&
        u.role === 'student' &&
        (u.loginId.toUpperCase() === regUpper ||
          u.loginId.toUpperCase() === `STU-${regUpper}` ||
          u.id === app.studentTempId)
    );
    const matchedFee = store.fees.find(
      f =>
        (f.tenantId || DEFAULT_TENANT_ID) === auth.tenantId &&
        (f.studentLoginId.toUpperCase() === regUpper ||
          f.studentLoginId.toUpperCase() === `STU-${regUpper}` ||
          (matchedStudent && f.studentId === matchedStudent.id))
    );

    const computedFeeStatus =
      app.feeStatus ||
      matchedFee?.status ||
      (app.status === 'verified' ? 'paid' : 'pending');

    return {
      ...app,
      tenantId: app.tenantId || DEFAULT_TENANT_ID,
      feeStatus: computedFeeStatus,
      feePaidAmount: matchedFee?.paidAmount ?? (computedFeeStatus === 'paid' ? app.feeAmount || 37000 : 0),
      feeTotalAmount: matchedFee?.totalAmount ?? app.feeAmount ?? 42500,
      linkedStudentId: matchedStudent?.id || app.studentTempId || null,
      studentRoomAllocated: matchedStudent?.roomNumber || app.allocatedRoomNumber || null
    };
  });

  return NextResponse.json({
    success: true,
    tenantId: auth.tenantId,
    role: auth.normalizedRole,
    count: enriched.length,
    applications: enriched
  });
}

/**
 * POST /api/applications
 * Create / submit a new hostel application scoped to tenant_id.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);
    const tenantId = auth.tenantId || body.tenantId || DEFAULT_TENANT_ID;

    const appData: GoogleDocVerificationForm = {
      id: body.id || `doc_form_${Date.now()}`,
      tenantId,
      tenant_id: tenantId,
      applicationNumber: body.applicationNumber || `APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      googleDocUrl: body.googleDocUrl || `https://hostelvoice.edu/admissions/app/${body.collegeRegisterNumber || 'NEW'}`,
      status: body.status || 'submitted_pending_audit',
      allocatedRoomNumber: body.allocatedRoomNumber || '101',
      allocatedBlock: body.allocatedBlock || 'Unit 1 (Block-A)',
      unitId: body.unitId || 'unit_1',
      course: body.course || 'Engineering',
      branch: body.branch,
      year: body.year,
      gender: body.gender,
      requestedBlock: body.requestedBlock,
      requestedRoomType: body.requestedRoomType,
      hasAccessibilityNeed: Boolean(body.hasAccessibilityNeed),
      dateOfBirth: body.dateOfBirth || '2006-01-01',
      studentName: body.studentName || 'Student Applicant',
      mobileNumber: body.mobileNumber || '+91 98765 43210',
      email: body.email || 'student@campus.edu',
      studentPhoto: body.studentPhoto || '',
      fatherName: body.fatherName || 'Parent',
      motherName: body.motherName || 'Parent',
      parentsPhoto: body.parentsPhoto || '',
      parentsMobileNumber: body.parentsMobileNumber || '',
      localGuardianName: body.localGuardianName || '',
      localGuardianMobile: body.localGuardianMobile || '',
      localGuardianPhoto: body.localGuardianPhoto || '',
      motherTongue: body.motherTongue || 'Kannada',
      collegeRegisterNumber: body.collegeRegisterNumber || `REG-${Date.now()}`,
      collegeIdPhoto: body.collegeIdPhoto || '',
      proofOfIdentityType: body.proofOfIdentityType || 'Aadhaar Card',
      proofOfIdentityDocument: body.proofOfIdentityDocument || '',
      feePaymentMethod: body.feePaymentMethod || 'Online',
      feePaymentProof: body.feePaymentProof || '',
      feeAmount: Number(body.feeAmount || 42500),
      feeStatus: body.feeStatus || 'pending',
      transactionRef: body.transactionRef || `TXN-${Date.now()}`,
      bedNumber: body.bedNumber || 1,
      sharingType: body.sharingType,
      receiptNumber: body.receiptNumber,
      submittedAt: body.submittedAt || new Date().toISOString(),
      source: body.source || 'online_self_registration'
    };

    const store = getServerStore();
    store.applications = [
      appData,
      ...store.applications.filter(
        a =>
          a.id !== appData.id &&
          a.collegeRegisterNumber.toUpperCase() !== appData.collegeRegisterNumber.toUpperCase()
      )
    ];

    return NextResponse.json({
      success: true,
      application: appData
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to submit application' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/applications
 * Update/verify/reject an existing hostel application (WARDEN & FEE_STAFF only, scoped to tenant_id).
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);
    const rbac = enforceRBAC(auth, ['WARDEN', 'FEE_STAFF']);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const { id, status, feeStatus, rejectionReason, notes } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Application ID is required' }, { status: 400 });
    }

    const store = getServerStore();
    const idx = store.applications.findIndex(a => a.id === id);
    if (idx === -1) {
      return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });
    }

    const target = store.applications[idx];
    const tenantCheck = enforceRBAC(
      auth,
      ['WARDEN', 'FEE_STAFF'],
      target.tenantId || target.tenant_id || DEFAULT_TENANT_ID
    );
    if (!tenantCheck.ok) {
      return NextResponse.json({ success: false, error: tenantCheck.error }, { status: tenantCheck.status });
    }

    const updated: GoogleDocVerificationForm = {
      ...target,
      ...(status && { status }),
      ...(feeStatus && { feeStatus }),
      ...(rejectionReason !== undefined && { rejectionReason }),
      ...(notes !== undefined && { notes }),
      ...(status === 'verified' && {
        verifiedAt: new Date().toISOString(),
        verifiedBy: `${auth.loginId} (${auth.normalizedRole})`,
        feeStatus: feeStatus || 'paid'
      })
    };

    store.applications[idx] = updated;

    return NextResponse.json({
      success: true,
      application: updated
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update application' },
      { status: 500 }
    );
  }
}
