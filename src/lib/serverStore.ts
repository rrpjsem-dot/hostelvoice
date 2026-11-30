import {
  Complaint,
  DutyMember,
  GoogleDocVerificationForm,
  HostelDetails,
  HostelRoom,
  MealFeedback,
  StudentFeeRecord,
  User,
  VisitorLogEntry
} from '@/types';
import {
  INITIAL_COMPLAINTS,
  INITIAL_DUTY_MEMBERS,
  INITIAL_FEES,
  INITIAL_GOOGLE_DOC_FORMS,
  INITIAL_HOSTEL,
  INITIAL_MEAL_FEEDBACKS,
  INITIAL_ROOMS,
  INITIAL_USERS
} from './mockData';
import { DEFAULT_TENANT_ID } from './rbac';

interface ServerStoreState {
  hostels: Record<string, HostelDetails>;
  users: User[];
  rooms: HostelRoom[];
  fees: StudentFeeRecord[];
  applications: GoogleDocVerificationForm[];
  workers: DutyMember[];
  complaints: Complaint[];
  visitors: VisitorLogEntry[];
  foodFeedbacks: MealFeedback[];
  allocationMutexLocked: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __hvServerStore: ServerStoreState | undefined;
}

function createInitialStore(): ServerStoreState {
  return {
    hostels: {
      [INITIAL_HOSTEL.id]: { ...INITIAL_HOSTEL, tenantId: DEFAULT_TENANT_ID }
    },
    users: INITIAL_USERS.map(u => ({
      ...u,
      tenantId: u.tenantId || DEFAULT_TENANT_ID,
      assignedHostelId: u.assignedHostelId || DEFAULT_TENANT_ID
    })),
    rooms: INITIAL_ROOMS.map(r => ({
      ...r,
      tenantId: r.tenantId || DEFAULT_TENANT_ID,
      allocatedStudentIds: [...r.allocatedStudentIds],
      allocatedStudentNames: [...r.allocatedStudentNames]
    })),
    fees: INITIAL_FEES.map(f => ({
      ...f,
      tenantId: f.tenantId || DEFAULT_TENANT_ID
    })),
    applications: INITIAL_GOOGLE_DOC_FORMS.map(a => ({
      ...a,
      tenantId: a.tenantId || DEFAULT_TENANT_ID,
      tenant_id: a.tenant_id || DEFAULT_TENANT_ID
    })),
    workers: INITIAL_DUTY_MEMBERS.map(w => ({
      ...w,
      tenantId: w.tenantId || DEFAULT_TENANT_ID,
      isActive: w.isActive !== false
    })),
    complaints: INITIAL_COMPLAINTS.map(c => ({
      ...c,
      tenantId: c.tenantId || DEFAULT_TENANT_ID
    })),
    visitors: [
      {
        id: 'vis_1',
        tenantId: DEFAULT_TENANT_ID,
        visitorName: 'Mr. Prakash Kulkarni',
        visitorType: 'Parent/Guardian',
        phone: '+91 98451 22019',
        idProofType: 'Aadhaar Card',
        idProofNumber: 'XXXX-XXXX-9021',
        studentName: 'Aarav Verma',
        staffOrRoomVisited: 'Aarav Verma (Room 101)',
        relation: 'Uncle / Local Guardian',
        roomNumber: '101',
        purpose: 'Monthly welfare check & book drop-off',
        vehicleNumber: 'KA-04-MB-4412',
        inTime: '10:30 AM',
        date: '2026-11-30',
        status: 'checked_in'
      },
      {
        id: 'vis_2',
        tenantId: DEFAULT_TENANT_ID,
        visitorName: 'Mrs. Kavitha Rao',
        visitorType: 'Parent/Guardian',
        phone: '+91 99001 44582',
        idProofType: 'Aadhaar Card',
        idProofNumber: 'XXXX-XXXX-3341',
        studentName: 'Ananya Sharma',
        staffOrRoomVisited: 'Ananya Sharma (Room 201)',
        relation: 'Mother',
        roomNumber: '201',
        purpose: 'Parent visit at Main Gate Lounge',
        vehicleNumber: 'KA-50-P-1092',
        inTime: '09:15 AM',
        outTime: '11:45 AM',
        date: '2026-11-29',
        status: 'checked_out'
      }
    ],
    foodFeedbacks: INITIAL_MEAL_FEEDBACKS.map(f => ({
      ...f,
      tenantId: f.tenantId || DEFAULT_TENANT_ID
    })),
    allocationMutexLocked: false
  };
}

export function getServerStore(): ServerStoreState {
  if (!globalThis.__hvServerStore) {
    globalThis.__hvServerStore = createInitialStore();
  }
  return globalThis.__hvServerStore;
}

export function getHostelForTenant(tenantId: string): HostelDetails {
  const store = getServerStore();
  if (store.hostels[tenantId]) {
    return store.hostels[tenantId];
  }
  const defaultHostel = Object.values(store.hostels)[0] || INITIAL_HOSTEL;
  return defaultHostel;
}

export function updateHostelForTenant(tenantId: string, patch: Partial<HostelDetails>): HostelDetails {
  const store = getServerStore();
  const current = getHostelForTenant(tenantId);
  const updated: HostelDetails = {
    ...current,
    ...patch
  };
  store.hostels[tenantId] = updated;
  return updated;
}

/**
 * Atomic transaction/lock for bed assignment so two concurrent requests cannot assign the same bed simultaneously.
 */
export function atomicAllocateRoomBed(params: {
  tenantId: string;
  studentId: string;
  studentName: string;
  studentLoginId?: string;
  roomId: string;
  bedNumber?: number;
  overrideReason?: string;
}): {
  ok: boolean;
  status: number;
  error?: string;
  room?: HostelRoom;
  bedNumber?: number;
} {
  const store = getServerStore();

  if (store.allocationMutexLocked) {
    return {
      ok: false,
      status: 409,
      error: '409 Conflict: Room allocation transaction in progress. Please retry in a moment.'
    };
  }

  store.allocationMutexLocked = true;
  try {
    const roomIdx = store.rooms.findIndex(
      r => r.id === params.roomId && (r.tenantId || DEFAULT_TENANT_ID) === params.tenantId
    );
    if (roomIdx === -1) {
      return { ok: false, status: 404, error: 'Room not found in this hostel tenant.' };
    }

    const room = store.rooms[roomIdx];
    const alreadyInThisRoom = room.allocatedStudentIds.includes(params.studentId);

    if (!alreadyInThisRoom && room.allocatedStudentIds.length >= room.capacity) {
      return {
        ok: false,
        status: 409,
        error: `Concurrency Conflict: Room ${room.roomNumber} has already reached maximum capacity (${room.capacity}/${room.capacity} beds occupied).`
      };
    }

    // Remove student from any prior room cleanly inside the same transaction
    store.rooms = store.rooms.map(r => {
      if (r.id === params.roomId) return r;
      if (!r.allocatedStudentIds.includes(params.studentId)) return r;
      const idx = r.allocatedStudentIds.indexOf(params.studentId);
      return {
        ...r,
        allocatedStudentIds: r.allocatedStudentIds.filter(id => id !== params.studentId),
        allocatedStudentNames: r.allocatedStudentNames.filter((_, i) => i !== idx)
      };
    });

    const targetRoom = store.rooms[roomIdx];
    const assignedBed = params.bedNumber || targetRoom.allocatedStudentIds.length + 1;

    if (!alreadyInThisRoom) {
      const label = params.studentLoginId
        ? `${params.studentName} (${params.studentLoginId})`
        : params.studentName;
      const updatedRoom: HostelRoom = {
        ...targetRoom,
        allocatedStudentIds: [...targetRoom.allocatedStudentIds, params.studentId],
        allocatedStudentNames: [...targetRoom.allocatedStudentNames, label]
      };
      store.rooms[roomIdx] = updatedRoom;
    }

    // Update student record
    store.users = store.users.map(u => {
      if (u.id !== params.studentId) return u;
      return {
        ...u,
        roomNumber: targetRoom.roomNumber,
        block: targetRoom.hostelBlock || targetRoom.unitName,
        unitId: targetRoom.unitId,
        unitName: targetRoom.unitName
      };
    });

    // Update matching hostel application
    store.applications = store.applications.map(app => {
      if (
        app.studentTempId === params.studentId ||
        (params.studentLoginId && app.collegeRegisterNumber.toUpperCase() === params.studentLoginId.toUpperCase())
      ) {
        return {
          ...app,
          allocatedRoomNumber: targetRoom.roomNumber,
          allocatedBlock: targetRoom.unitName,
          unitId: targetRoom.unitId,
          bedNumber: assignedBed,
          notes: params.overrideReason ? `Warden Override: ${params.overrideReason}` : app.notes
        };
      }
      return app;
    });

    return {
      ok: true,
      status: 200,
      room: store.rooms[roomIdx],
      bedNumber: assignedBed
    };
  } finally {
    store.allocationMutexLocked = false;
  }
}

export function getVisitorsForTenant(tenantId: string): VisitorLogEntry[] {
  const store = getServerStore();
  return store.visitors.filter(v => !v.tenantId || v.tenantId === tenantId);
}

export function addVisitorForTenant(
  tenantId: string,
  entry: Omit<VisitorLogEntry, 'id' | 'status'>
): VisitorLogEntry {
  const store = getServerStore();
  const newEntry: VisitorLogEntry = {
    ...entry,
    id: `vis_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tenantId,
    status: 'checked_in'
  };
  store.visitors.unshift(newEntry);
  return newEntry;
}

export function checkoutVisitorForTenant(
  tenantId: string,
  id: string
): { success: boolean; entry?: VisitorLogEntry; error?: string } {
  const store = getServerStore();
  const idx = store.visitors.findIndex(v => v.id === id && (!v.tenantId || v.tenantId === tenantId));
  if (idx === -1) {
    return { success: false, error: 'Visitor record not found.' };
  }
  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  store.visitors[idx] = {
    ...store.visitors[idx],
    status: 'checked_out',
    outTime: nowTime
  };
  return { success: true, entry: store.visitors[idx] };
}

export function getFoodFeedbacksForTenant(tenantId: string): MealFeedback[] {
  const store = getServerStore();
  return store.foodFeedbacks.filter(f => !f.tenantId || f.tenantId === tenantId);
}

export function addFoodFeedbackForTenant(
  tenantId: string,
  feedback: Omit<MealFeedback, 'id' | 'createdAt'>
): MealFeedback {
  const store = getServerStore();
  const newFeedback: MealFeedback = {
    ...feedback,
    id: `mf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tenantId,
    createdAt: new Date().toISOString()
  };
  store.foodFeedbacks.unshift(newFeedback);
  return newFeedback;
}
