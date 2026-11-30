import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_TENANT_ID, enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { getServerStore } from '@/lib/serverStore';

const WORKER_MANAGER_ROLES = [
  'WARDEN',
  'MAINTENANCE_INCHARGE',
  'CLEANING_INCHARGE',
  'MESS_INCHARGE',
  'SECURITY_GUARD'
] as const;

async function handleUpdateWorker(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const body = await req.json();
    const auth = extractAuthContext(req, body);
    const rbac = enforceRBAC(auth, [...WORKER_MANAGER_ROLES]);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const store = getServerStore();
    const idx = store.workers.findIndex(w => w.id === id);
    if (idx === -1) {
      return NextResponse.json({ success: false, error: 'Worker record not found.' }, { status: 404 });
    }

    const existing = store.workers[idx];
    const tenantCheck = enforceRBAC(
      auth,
      [...WORKER_MANAGER_ROLES],
      existing.tenantId || DEFAULT_TENANT_ID
    );
    if (!tenantCheck.ok) {
      return NextResponse.json({ success: false, error: tenantCheck.error }, { status: tenantCheck.status });
    }

    const updatedPhone = body.phone !== undefined ? String(body.phone).trim() : body.contact !== undefined ? String(body.contact).trim() : existing.phone || existing.contact;
    const updatedTrade = body.trade !== undefined ? String(body.trade).trim() : body.role !== undefined ? String(body.role).trim() : existing.trade || existing.role;
    const updatedActive = body.isActive !== undefined ? Boolean(body.isActive) : body.is_active !== undefined ? Boolean(body.is_active) : existing.isActive !== false;

    const updated = {
      ...existing,
      ...(body.name !== undefined && { name: String(body.name).trim() }),
      phone: updatedPhone,
      contact: updatedPhone,
      trade: updatedTrade,
      role: updatedTrade,
      ...(body.assignedBlock !== undefined && { assignedBlock: String(body.assignedBlock).trim() }),
      ...(body.shift !== undefined && { shift: String(body.shift).trim() }),
      ...(body.status !== undefined && { status: body.status }),
      isActive: updatedActive,
      status: !updatedActive ? 'inactive' : (body.status || (existing.status === 'inactive' ? 'on_duty' : existing.status))
    };

    store.workers[idx] = updated;

    return NextResponse.json({
      success: true,
      message: `Worker "${updated.name}" updated successfully.`,
      worker: updated
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update worker' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return handleUpdateWorker(req, ctx);
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return handleUpdateWorker(req, ctx);
}

/**
 * DELETE /api/workers/[id]
 * Soft-deletes worker (is_active = false) so historical maintenance ticket records remain intact.
 */
export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const auth = extractAuthContext(req);
  const rbac = enforceRBAC(auth, [...WORKER_MANAGER_ROLES]);
  if (!rbac.ok) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
  }

  const store = getServerStore();
  const idx = store.workers.findIndex(w => w.id === id);
  if (idx === -1) {
    return NextResponse.json({ success: false, error: 'Worker record not found.' }, { status: 404 });
  }

  const existing = store.workers[idx];
  const tenantCheck = enforceRBAC(
    auth,
    [...WORKER_MANAGER_ROLES],
    existing.tenantId || DEFAULT_TENANT_ID
  );
  if (!tenantCheck.ok) {
    return NextResponse.json({ success: false, error: tenantCheck.error }, { status: tenantCheck.status });
  }

  store.workers[idx] = {
    ...existing,
    isActive: false,
    status: 'inactive'
  };

  return NextResponse.json({
    success: true,
    message: `Worker "${existing.name}" deactivated (soft-deleted). Historical ticket assignments preserved.`,
    worker: store.workers[idx]
  });
}
