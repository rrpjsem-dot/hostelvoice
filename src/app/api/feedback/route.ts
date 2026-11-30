import { NextRequest, NextResponse } from 'next/server';
import { enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { getFoodFeedbacksForTenant, addFoodFeedbackForTenant } from '@/lib/serverStore';
import { DayOfWeek, MealType, TasteRating } from '@/types';

/**
 * GET /api/feedback
 * Returns tenant-scoped student meal feedbacks and statistical aggregates.
 * Accessible by: STUDENT, WARDEN, MESS_INCHARGE.
 */
export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  const rbac = enforceRBAC(auth, ['STUDENT', 'WARDEN', 'MESS_INCHARGE', 'FEE_STAFF', 'SECURITY_GUARD', 'CLEANING_INCHARGE', 'MAINTENANCE_INCHARGE']);
  if (!rbac.ok) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
  }

  const feedbacks = getFoodFeedbacksForTenant(auth.tenantId);
  const total = feedbacks.length;
  const avgRating = total > 0 
    ? Number((feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / total).toFixed(1))
    : 4.8;

  const byMealSlot: Record<string, { count: number; avgRating: number }> = {};
  ['breakfast', 'lunch', 'snacks', 'dinner'].forEach(slot => {
    const slotFeedbacks = feedbacks.filter(f => f.mealType === slot);
    const slotTotal = slotFeedbacks.length;
    const slotAvg = slotTotal > 0
      ? Number((slotFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / slotTotal).toFixed(1))
      : 4.5;
    byMealSlot[slot] = { count: slotTotal, avgRating: slotAvg };
  });

  return NextResponse.json({
    success: true,
    tenantId: auth.tenantId,
    stats: {
      totalReviews: total,
      overallAverageRating: avgRating,
      byMealSlot
    },
    data: feedbacks
  });
}

/**
 * POST /api/feedback
 * Allows students to submit meal reviews and inspection ratings.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);

    const rbac = enforceRBAC(auth, ['STUDENT', 'WARDEN', 'MESS_INCHARGE']);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
    const mealType = (body.mealType as MealType) || 'lunch';
    const day = (body.day as DayOfWeek) || 'Monday';
    const date = String(body.date || new Date().toISOString().slice(0, 10));
    const taste = (body.taste as TasteRating) || (rating >= 4 ? 'Good' : 'Average');
    const hygieneRating = Math.max(1, Math.min(5, Number(body.hygieneRating) || 5));
    const tags = Array.isArray(body.tags) ? body.tags : [];
    const comment = String(body.comment || '').trim();
    const studentId = auth.userId || String(body.studentId || 'student_guest');
    const studentName = String(body.studentName || 'Resident Student');
    const roomNumber = String(body.roomNumber || '101');
    const locationCoords = body.locationCoords || '13.1504°N, 77.6080°E';

    const saved = addFoodFeedbackForTenant(auth.tenantId, {
      studentId,
      studentName,
      roomNumber,
      day,
      mealType,
      date,
      rating,
      taste,
      hygieneRating,
      tags,
      comment,
      locationCoords
    });

    return NextResponse.json({
      success: true,
      message: 'Meal feedback submitted successfully',
      data: saved
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: 'Failed to process meal feedback: ' + (err?.message || 'Server error') },
      { status: 500 }
    );
  }
}
