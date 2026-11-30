import { NextRequest, NextResponse } from 'next/server';
import { getHostelForTenant, getServerStore } from '@/lib/serverStore';
import { buildApplicationSlipPdfBytes } from '@/lib/pdfGenerator';
import { DEFAULT_TENANT_ID } from '@/lib/rbac';

/**
 * GET /api/applications/[id]/slip
 * Generates and downloads a formatted PDF hostel application slip with CORS headers.
 */
export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const store = getServerStore();
  const cleanParam = decodeURIComponent(id).toUpperCase();

  const app = store.applications.find(
    a =>
      a.id.toUpperCase() === cleanParam ||
      (a.applicationNumber || '').toUpperCase() === cleanParam ||
      a.collegeRegisterNumber.toUpperCase() === cleanParam ||
      `STU-${a.collegeRegisterNumber}`.toUpperCase() === cleanParam
  );

  const student = store.users.find(
    u =>
      u.role === 'student' &&
      (u.id.toUpperCase() === cleanParam ||
        u.loginId.toUpperCase() === cleanParam ||
        (u.usn || '').toUpperCase() === cleanParam)
  );

  const tenantId =
    app?.tenantId ||
    student?.tenantId ||
    req.nextUrl.searchParams.get('tenant_id') ||
    DEFAULT_TENANT_ID;
  const hostel = getHostelForTenant(tenantId);

  const fallbackName = req.nextUrl.searchParams.get('studentName') || app?.studentName || student?.name || 'Resident Student';
  const fallbackUsn = req.nextUrl.searchParams.get('usn') || app?.collegeRegisterNumber || student?.loginId || '1MV24CS119';
  const fallbackAppId = req.nextUrl.searchParams.get('applicationId') || app?.applicationNumber || `APP-2026-${fallbackUsn.slice(-4)}`;
  const fallbackRoom = req.nextUrl.searchParams.get('roomPreference') ||
    (app ? `Room ${app.allocatedRoomNumber} (${app.allocatedBlock}) Bed #${app.bedNumber || 1}` : `Room ${student?.roomNumber || '101'} (${student?.block || 'Block-A'})`);
  const fallbackDate = req.nextUrl.searchParams.get('submissionDate') || (app?.submittedAt || new Date().toISOString()).slice(0, 10);
  const fallbackFeeStatus = req.nextUrl.searchParams.get('feeStatus') || app?.feeStatus || (app?.status === 'verified' ? 'Paid & Verified' : 'Pending Verification');

  const pdfBytes = buildApplicationSlipPdfBytes({
    applicationId: fallbackAppId,
    studentName: fallbackName,
    usn: fallbackUsn,
    roomPreference: fallbackRoom,
    submissionDate: fallbackDate,
    feeStatus: fallbackFeeStatus,
    feeAmount: app?.feeAmount || 42500,
    transactionRef: app?.transactionRef || app?.feePaymentProof || 'ONLINE-REF',
    paymentMethod: app?.feePaymentMethod || 'Online',
    course: app?.course || student?.course || 'B.E. Engineering',
    guardianName: app?.fatherName || app?.localGuardianName || 'Parent / Guardian',
    guardianPhone: app?.parentsMobileNumber || app?.localGuardianMobile || student?.phone || 'On Record',
    hostelName: hostel.name,
    officialEmail: hostel.officialEmail || hostel.wardenEmail,
    officialWhatsapp: hostel.officialWhatsappNumber || hostel.wardenContact
  });

  const safeFilename = `Application_Slip_${fallbackUsn.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
  const pdfBuffer = Buffer.from(pdfBytes);

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${safeFilename}"`,
      'Content-Length': String(pdfBuffer.byteLength),
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-id, x-user-role, x-tenant-id',
      'Cache-Control': 'no-store'
    }
  });
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-id, x-user-role, x-tenant-id'
    }
  });
}
