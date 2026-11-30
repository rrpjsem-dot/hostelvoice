import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_TENANT_ID, enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { getServerStore } from '@/lib/serverStore';
import { DutyMember } from '@/types';

const WORKER_MANAGER_ROLES = [
  'WARDEN',
  'MAINTENANCE_INCHARGE',
  'CLEANING_INCHARGE',
  'MESS_INCHARGE',
  'SECURITY_GUARD'
] as const;

/**
 * GET /api/workers
 * Lists hostel workers/staff scoped to auth.tenantId, enriched with openTicketsCount.
 */
export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  const rbac = enforceRBAC(auth, [...WORKER_MANAGER_ROLES]);
  if (!rbac.ok) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
  }

  const includeInactive = req.nextUrl.searchParams.get('includeInactive') === 'true';
  const departmentFilter = req.nextUrl.searchParams.get('department');

  const store = getServerStore();
  let scopedWorkers = store.workers.filter(
    w => (w.tenantId || DEFAULT_TENANT_ID) === auth.tenantId
  );

  if (!includeInactive) {
    scopedWorkers = scopedWorkers.filter(w => w.isActive !== false);
  }

  if (departmentFilter && departmentFilter !== 'all') {
    scopedWorkers = scopedWorkers.filter(w => w.department === departmentFilter);
  }

  const enriched = scopedWorkers.map(w => {
    const openTicketsCount = store.complaints.filter(
      c =>
        (c.tenantId || DEFAULT_TENANT_ID) === auth.tenantId &&
        c.status !== 'resolved' &&
        (c.assignedWorkerId === w.id ||
          (c.assignedWorkerName && c.assignedWorkerName.toLowerCase() === w.name.toLowerCase()))
    ).length;

    return {
      ...w,
      isActive: w.isActive !== false,
      phone: w.phone || w.contact,
      openTicketsCount
    };
  });

  return NextResponse.json({
    success: true,
    tenantId: auth.tenantId,
    count: enriched.length,
    workers: enriched
  });
}

/**
 * POST /api/workers
 * Adds a new ground worker / maintenance technician scoped to auth.tenantId.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);
    const rbac = enforceRBAC(auth, [...WORKER_MANAGER_ROLES]);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const name = String(body.name || '').trim();
    const phone = String(body.phone || body.contact || '').trim();
    const trade = String(body.trade || body.role || '').trim();
    const assignedBlock = String(body.assignedBlock || 'All Blocks').trim();
    const shift = String(body.shift || 'Full Day (08:00 - 18:00)').trim();
    const department = String(
      body.department ||
        (auth.normalizedRole === 'CLEANING_INCHARGE'
          ? 'cleaning'
          : auth.normalizedRole === 'MESS_INCHARGE'
          ? 'mess'
          : auth.normalizedRole === 'SECURITY_GUARD'
          ? 'security'
          : 'maintenance')
    );

    if (!name || !phone || !trade) {
      return NextResponse.json(
        { success: false, error: 'Validation error: Full Name, Phone Number, and Trade/Role are required.' },
        { status: 400 }
      );
    }

    const store = getServerStore();
    const prefix = department === 'maintenance' ? 'MNT' : department === 'cleaning' ? 'CLN' : department === 'mess' ? 'MESS' : 'WRK';
    const newWorker: DutyMember = {
      id: `dm_${Date.now()}`,
      staffId: `WRK-${prefix}-${Math.floor(100 + Math.random() * 899)}`,
      tenantId: auth.tenantId,
      name,
      role: trade,
      trade,
      department,
      assignedBlock,
      shift,
      contact: phone,
      phone,
      status: 'on_duty',
      isActive: true,
      openTicketsCount: 0
    };

    store.workers = [newWorker, ...store.workers];

    return NextResponse.json({
      success: true,
      message: `Worker "${name}" (${trade}) added to ${assignedBlock}.`,
      worker: newWorker
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to add worker' },
      { status: 500 }
    );
  }
}
