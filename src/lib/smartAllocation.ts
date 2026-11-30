import {
  HostelRoom,
  HostelUnit,
  SmartAllocationCandidate,
  SmartAllocationRecommendation,
  User
} from '@/types';

export interface SmartAllocationInputStudent {
  id: string;
  name: string;
  usn: string;
  gender?: string;
  branch?: string;
  course?: string;
  year?: string;
  requestedBlock?: string;
  requestedRoomType?: string;
  hasAccessibilityNeed?: boolean;
}

function normalizeGender(g?: string): 'male' | 'female' | 'other' {
  const s = (g || '').trim().toLowerCase();
  if (s.startsWith('f') || s.includes('girl') || s.includes('women')) return 'female';
  if (s.startsWith('m') || s.includes('boy') || s.includes('men')) return 'male';
  return 'other';
}

function normalizeBlock(block?: string): string {
  const s = (block || '').toUpperCase();
  if (s.includes('BLOCK-A') || s.includes('BLK-A') || s.includes('UNIT 1') || s === 'A') return 'BLOCK-A';
  if (s.includes('BLOCK-B') || s.includes('BLK-B') || s.includes('UNIT 2') || s === 'B') return 'BLOCK-B';
  if (s.includes('BLOCK-C') || s.includes('BLK-C') || s.includes('UNIT 3') || s === 'C') return 'BLOCK-C';
  return s.trim();
}

function extractRequestedCapacity(roomType?: string): number | null {
  if (!roomType) return null;
  const lower = roomType.toLowerCase();
  if (lower.includes('1') || lower.includes('single')) return 1;
  if (lower.includes('2') || lower.includes('double')) return 2;
  if (lower.includes('3') || lower.includes('triple')) return 3;
  if (lower.includes('4') || lower.includes('quad')) return 4;
  return null;
}

function inferRoomGender(room: HostelRoom, occupants: User[]): 'male' | 'female' | 'coed' {
  if (room.genderRestriction) return room.genderRestriction;
  if (occupants.length > 0 && occupants[0].gender) {
    const occG = normalizeGender(occupants[0].gender);
    if (occG === 'male' || occG === 'female') return occG;
  }
  const block = normalizeBlock(room.hostelBlock || room.unitName);
  if (block === 'BLOCK-B') return 'female';
  if (block === 'BLOCK-A') return 'male';
  return 'coed';
}

function normalizeYear(y?: string): string {
  const s = (y || '').trim().toLowerCase();
  if (s.includes('1') || s.includes('fresh')) return '1st Year';
  if (s.includes('2') || s.includes('3rd sem') || s.includes('4th sem') || s.includes('soph')) return '2nd Year';
  if (s.includes('3') || s.includes('5th sem') || s.includes('6th sem') || s.includes('jun')) return '3rd Year';
  if (s.includes('4') || s.includes('7th sem') || s.includes('8th sem') || s.includes('sen')) return '4th Year';
  return s;
}

function normalizeBranch(b?: string, course?: string): string {
  const raw = `${b || ''} ${course || ''}`.toUpperCase();
  if (raw.includes('CSE') || raw.includes('COMPUTER SCIENCE')) return 'CSE';
  if (raw.includes('ISE') || raw.includes('INFORMATION SCIENCE')) return 'ISE';
  if (raw.includes('ECE') || raw.includes('ELECTRONICS')) return 'ECE';
  if (raw.includes('ME') || raw.includes('MECHANICAL')) return 'MECH';
  if (raw.includes('AI') || raw.includes('ARTIFICIAL')) return 'AI&DS';
  return (b || course || 'GENERAL').trim().toUpperCase();
}

/**
 * Evaluate and rank eligible rooms for an unallocated student using:
 * 1. Hard Filters (capacity < max, gender match, requested block, requested room type, ground-floor accessibility)
 * 2. Compatibility & Optimization Scoring (shared year/branch with roommates, partial fill preference over empty rooms)
 */
export function evaluateSmartRoomCandidates(
  student: SmartAllocationInputStudent,
  rooms: HostelRoom[],
  users: User[],
  _units?: HostelUnit[]
): SmartAllocationRecommendation {
  const stuGender = normalizeGender(student.gender);
  const stuBranch = normalizeBranch(student.branch, student.course);
  const stuYear = normalizeYear(student.year);
  const reqBlock = student.requestedBlock && student.requestedBlock !== 'any'
    ? normalizeBlock(student.requestedBlock)
    : '';
  const reqCap = extractRequestedCapacity(student.requestedRoomType);
  const isMedical = Boolean(student.hasAccessibilityNeed);

  const candidates: SmartAllocationCandidate[] = [];

  for (const room of rooms) {
    const occupiedCount = room.allocatedStudentIds?.length || 0;
    // Hard Filter 1: Room must have at least 1 available bed
    if (occupiedCount >= room.capacity) continue;

    // Resolve existing roommates in this room
    const roommates = room.allocatedStudentIds
      .map(id => users.find(u => u.id === id))
      .filter((u): u is User => Boolean(u));

    // Hard Filter 2: Gender match
    const roomGender = inferRoomGender(room, roommates);
    if (stuGender !== 'other' && roomGender !== 'coed' && roomGender !== stuGender) {
      continue;
    }

    // Hard Filter 3: Requested Hostel Block
    const roomBlock = normalizeBlock(room.hostelBlock || room.unitName);
    if (reqBlock && roomBlock !== reqBlock) {
      continue;
    }

    // Hard Filter 4: Requested Room Type / Capacity
    if (reqCap !== null && room.capacity !== reqCap) {
      continue;
    }

    // Hard Filter 5: Ground-floor requirement / strong prioritization for accessibility
    // Note: if there are ground floor rooms matching, non-ground floor should not outscore them;
    // if strict medical flag is true and floor > 1, apply heavy penalty or exclude unless no ground floor exists.
    const isGroundFloor = room.floor === 1;

    // Priority 2: Scoring Engine (Base 40 points for passing all Hard Filters)
    let score = 40;
    const matchReasons: string[] = [];

    if (roomGender !== 'coed') {
      matchReasons.push(`Gender Matched (${roomGender === 'male' ? 'Male Wing' : 'Female Wing'})`);
    } else {
      matchReasons.push('Co-Ed / PG Wing Eligible');
    }

    if (reqBlock) {
      matchReasons.push(`Requested Block (${roomBlock})`);
    }
    if (reqCap !== null) {
      matchReasons.push(`Matches ${reqCap}-Sharing Preference`);
    }

    // Check Accessibility / Medical Flag
    let isAccessibilityMatch = false;
    if (isMedical) {
      if (isGroundFloor) {
        score += 45;
        isAccessibilityMatch = true;
        matchReasons.unshift('Ground-Floor Accessibility Match (Medical Priority)');
      } else {
        score -= 30;
      }
    }

    // Occupancy Optimization: Partially filled rooms > Empty rooms (conserves lighting/HVAC/water)
    const availableBeds = room.capacity - occupiedCount;
    if (occupiedCount > 0 && occupiedCount < room.capacity) {
      score += 20;
      matchReasons.push(`Occupancy Optimized (${occupiedCount}/${room.capacity} Filled, ${availableBeds} Bed Available)`);
    } else {
      score += 5;
      matchReasons.push(`All ${availableBeds} Beds Available (Empty Room)`);
    }

    // Roommate Compatibility: Same Year & Same Branch
    let sameYearCount = 0;
    let sameBranchCount = 0;

    for (const mate of roommates) {
      const mateYear = normalizeYear(mate.year || mate.course);
      const mateBranch = normalizeBranch(mate.branch, mate.course);
      if (stuYear && mateYear && stuYear === mateYear) {
        sameYearCount += 1;
      }
      if (stuBranch && mateBranch && stuBranch === mateBranch) {
        sameBranchCount += 1;
      }
    }

    if (sameYearCount > 0 && sameBranchCount > 0) {
      score += 35;
      matchReasons.unshift(`Same Year & Branch (${stuYear}, ${stuBranch})`);
    } else if (sameYearCount > 0) {
      score += 20;
      matchReasons.unshift(`Same Academic Year (${stuYear})`);
    } else if (sameBranchCount > 0) {
      score += 20;
      matchReasons.unshift(`Same Department Branch (${stuBranch})`);
    }

    const cappedScore = Math.max(10, Math.min(100, score));
    const nextBedNumber = occupiedCount + 1;

    candidates.push({
      room,
      bedNumber: nextBedNumber,
      score: cappedScore,
      matchReasons,
      roommateMatches: {
        sameYearCount,
        sameBranchCount,
        existingOccupants: roommates.map(m => `${m.name} (${normalizeBranch(m.branch, m.course)}, ${normalizeYear(m.year || m.course) || 'Student'})`)
      },
      isAccessibilityMatch
    });
  }

  // Sort strictly descending by Score, then Ground Floor if accessibility, then occupied > 0
  candidates.sort((a, b) => {
    if (isMedical && a.room.floor !== b.room.floor) {
      if (a.room.floor === 1) return -1;
      if (b.room.floor === 1) return 1;
    }
    if (b.score !== a.score) return b.score - a.score;
    return b.room.allocatedStudentIds.length - a.room.allocatedStudentIds.length;
  });

  return {
    student: {
      id: student.id,
      name: student.name,
      usn: student.usn,
      gender: stuGender,
      branch: stuBranch,
      year: stuYear || '1st Year',
      requestedBlock: student.requestedBlock,
      requestedRoomType: student.requestedRoomType,
      hasAccessibilityNeed: isMedical
    },
    bestCandidate: candidates[0] || null,
    alternatives: candidates.slice(0, 5),
    status: candidates.length > 0 ? 'matched' : 'no_eligible_room'
  };
}
