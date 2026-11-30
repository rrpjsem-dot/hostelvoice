import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_TENANT_ID, enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { atomicAllocateRoomBed, getServerStore } from '@/lib/serverStore';
import { evaluateSmartRoomCandidates } from '@/lib/smartAllocation';

/**
 * GET /api/rooms/allocate
 * Runs rule-based Smart Room Allocation scoring for unallocated students scoped to auth.tenantId.
 * Strictly guarded for WARDEN role.
 */
export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  const rbac = enforceRBAC(auth, ['WARDEN']);
  if (!rbac.ok) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
  }

  const store = getServerStore();
  const tenantRooms = store.rooms.filter(r => (r.tenantId || DEFAULT_TENANT_ID) === auth.tenantId);
  const tenantUsers = store.users.filter(u => (u.tenantId || DEFAULT_TENANT_ID) === auth.tenantId);

  const unallocated = tenantUsers.filter(u => u.role === 'student' && !u.roomNumber);

  const recommendations = unallocated.map(stu =>
    evaluateSmartRoomCandidates(
      {
        id: stu.id,
        name: stu.name,
        usn: stu.usn || stu.loginId,
        gender: stu.gender,
        branch: stu.branch,
        course: stu.course,
        year: stu.year,
        requestedBlock: stu.requestedBlock,
        requestedRoomType: stu.requestedRoomType,
        hasAccessibilityNeed: stu.hasAccessibilityNeed
      },
      tenantRooms,
      tenantUsers
    )
  );

  return NextResponse.json({
    success: true,
    tenantId: auth.tenantId,
    unallocatedCount: unallocated.length,
    recommendations
  });
}

/**
 * POST /api/rooms/allocate
 * Atomically commits a bed assignment inside a synchronized lock/transaction.
 * Supports single Confirm & Allocate or Override with custom roomId / bedNumber.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);
    const rbac = enforceRBAC(auth, ['WARDEN']);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const { studentId, studentName, studentLoginId, roomId, bedNumber, overrideReason } = body;
    if (!studentId || !roomId) {
      return NextResponse.json(
        { success: false, error: 'studentId and roomId are required for atomic bed allocation.' },
        { status: 400 }
      );
    }

    const store = getServerStore();
    const targetStu = store.users.find(u => u.id === studentId);
    if (targetStu && (targetStu.tenantId || DEFAULT_TENANT_ID) !== auth.tenantId) {
      return NextResponse.json(
        { success: false, error: '403 Forbidden: Student belongs to a different tenant.' },
        { status: 403 }
      );
    }

    const res = atomicAllocateRoomBed({
      tenantId: auth.tenantId,
      studentId,
      studentName: studentName || targetStu?.name || 'Student Resident',
      studentLoginId: studentLoginId || targetStu?.loginId,
      roomId,
      bedNumber: bedNumber ? Number(bedNumber) : undefined,
      overrideReason
    });

    if (!res.ok) {
      return NextResponse.json({ success: false, error: res.error }, { status: res.status });
    }

    return NextResponse.json({
      success: true,
      message: `Atomically allocated Bed #${res.bedNumber} in Room ${res.room?.roomNumber} (${res.room?.unitName}).`,
      room: res.room,
      bedNumber: res.bedNumber
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Atomic room allocation failed' },
      { status: 500 }
    );
  }
}
