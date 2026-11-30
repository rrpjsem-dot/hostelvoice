import { NextRequest, NextResponse } from 'next/server';
import { enforceRBAC, extractAuthContext } from '@/lib/rbac';
import {
  getVisitorsForTenant,
  addVisitorForTenant,
  checkoutVisitorForTenant
} from '@/lib/serverStore';
import { VisitorLogEntry, VisitorType } from '@/types';

/**
 * GET /api/visitors
 * Accessible by: SECURITY_GUARD and WARDEN (read-only inspection).
 */
export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  const rbac = enforceRBAC(auth, ['SECURITY_GUARD', 'WARDEN']);
  if (!rbac.ok) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
  }

  const visitors = getVisitorsForTenant(auth.tenantId);
  return NextResponse.json({
    success: true,
    tenantId: auth.tenantId,
    data: visitors,
    isReadOnly: auth.normalizedRole === 'WARDEN'
  });
}

/**
 * POST /api/visitors
 * Strictly Gate Incharge / Security Guard ONLY.
 * Warden tokens are blocked with 403 Forbidden.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);

    if (auth.normalizedRole === 'WARDEN') {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Warden has strictly read-only inspection access. Only Gate Incharge / Security Guard can check in visitors.'
        },
        { status: 403 }
      );
    }

    const rbac = enforceRBAC(auth, ['SECURITY_GUARD']);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const visitorName = String(body.visitorName || '').trim();
    const visitorType = (body.visitorType as VisitorType) || 'Guest';
    const phone = String(body.phone || '').trim();
    const idProofType = body.idProofType || 'Aadhaar Card';
    const idProofNumber = String(body.idProofNumber || '').trim();
    const purpose = String(body.purpose || '').trim();
    const staffOrRoomVisited = String(body.staffOrRoomVisited || body.studentName || '').trim();
    const vehicleNumber = body.vehicleNumber ? String(body.vehicleNumber).trim() : undefined;
    const date = body.date || '2026-11-30';
    const inTime = body.inTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (!visitorName || !phone || !purpose) {
      return NextResponse.json(
        { success: false, error: 'Validation failed: Visitor Name, Phone Number, and Purpose are required.' },
        { status: 400 }
      );
    }

    const newVisitor = addVisitorForTenant(auth.tenantId, {
      visitorName,
      visitorType,
      phone,
      idProofType,
      idProofNumber,
      studentName: staffOrRoomVisited,
      staffOrRoomVisited,
      relation: body.relation || 'Visitor',
      roomNumber: body.roomNumber || 'N/A',
      purpose,
      vehicleNumber,
      inTime,
      date
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Visitor successfully checked in at Main Gate.',
        data: newVisitor
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to process visitor check-in.' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/visitors
 * Mark Exit / Check Out
 * Strictly Gate Incharge / Security Guard ONLY.
 * Warden tokens are blocked with 403 Forbidden.
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);

    if (auth.normalizedRole === 'WARDEN') {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Warden has strictly read-only inspection access. Only Gate Incharge / Security Guard can check out visitors.'
        },
        { status: 403 }
      );
    }

    const rbac = enforceRBAC(auth, ['SECURITY_GUARD']);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const visitorId = String(body.visitorId || body.id || '').trim();
    if (!visitorId) {
      return NextResponse.json(
        { success: false, error: 'Visitor ID is required to mark exit.' },
        { status: 400 }
      );
    }

    const res = checkoutVisitorForTenant(auth.tenantId, visitorId);
    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Visitor successfully checked out.',
      data: res.entry
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to check out visitor.' },
      { status: 500 }
    );
  }
}
