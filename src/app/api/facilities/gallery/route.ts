import { NextRequest, NextResponse } from 'next/server';
import { enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { FacilityPhoto, FacilityPhotoCategory } from '@/types';

// In-memory server store fallback for facility photos
let serverFacilityPhotos: FacilityPhoto[] = [
  {
    id: 'fac_1',
    url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
    caption: 'Double Sharing Premium Room with study desks and personal wardrobes',
    category: 'Sample Rooms',
    roomType: 'Double',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:00:00.000Z',
    order: 0
  },
  {
    id: 'fac_2',
    url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
    caption: 'Single Occupancy Deluxe Room with ample ventilation and daylight',
    category: 'Sample Rooms',
    roomType: 'Single',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:15:00.000Z',
    order: 1
  },
  {
    id: 'fac_3',
    url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
    caption: 'Clean attached & common sanitised washrooms with 24x7 solar hot water',
    category: 'Washrooms / Bathrooms',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:30:00.000Z',
    order: 2
  },
  {
    id: 'fac_4',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    caption: 'Spacious Residential Wing corridors with high-speed Wi-Fi access points',
    category: 'Living Units / Corridors',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T10:45:00.000Z',
    order: 3
  },
  {
    id: 'fac_5',
    url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80',
    caption: 'Quiet Study Lounge & Reading Hall with air conditioning & high-speed Wi-Fi',
    category: 'Study & Common Areas',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T11:00:00.000Z',
    order: 4
  },
  {
    id: 'fac_6',
    url: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?auto=format&fit=crop&w=1200&q=80',
    caption: 'FSSAI-certified hygienic dining & mess hall with 400-seat seating capacity',
    category: 'Dining / Mess Hall',
    uploadedByName: 'Fee Incharge / Admission Office',
    uploadedAt: '2026-11-20T11:15:00.000Z',
    order: 5
  }
];

/**
 * GET /api/facilities/gallery
 * Public read access for applicants & students.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');

  let photos = [...serverFacilityPhotos];
  if (category) {
    photos = photos.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  photos.sort((a, b) => a.order - b.order);

  return NextResponse.json({
    success: true,
    data: photos
  });
}

/**
 * POST /api/facilities/gallery
 * Strictly Admission Incharge (FEE_STAFF) or Warden.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);

    const rbac = enforceRBAC(auth, ['FEE_STAFF', 'WARDEN']);
    if (!rbac.ok) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Only Admission Incharge (Fee Staff) can upload facility photos.'
        },
        { status: 403 }
      );
    }

    const url = String(body.url || '').trim();
    const caption = String(body.caption || '').trim();
    const category = body.category as FacilityPhotoCategory;
    const roomType = body.roomType;

    if (!url || !caption || !category) {
      return NextResponse.json(
        { success: false, error: 'Validation failed: Image URL, Caption, and Category are required.' },
        { status: 400 }
      );
    }

    const newPhoto: FacilityPhoto = {
      id: `fac_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tenantId: auth.tenantId,
      url,
      caption,
      category,
      roomType,
      uploadedByName: auth.loginId,
      uploadedAt: new Date().toISOString(),
      order: serverFacilityPhotos.length
    };

    serverFacilityPhotos.push(newPhoto);

    return NextResponse.json({
      success: true,
      message: 'Photo uploaded to hostel facility gallery.',
      data: newPhoto
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to upload photo.' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/facilities/gallery
 * Strictly Admission Incharge (FEE_STAFF) or Warden.
 */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const photoId = searchParams.get('id');
    const auth = extractAuthContext(req);

    const rbac = enforceRBAC(auth, ['FEE_STAFF', 'WARDEN']);
    if (!rbac.ok) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Only Admission Incharge (Fee Staff) can delete facility photos.'
        },
        { status: 403 }
      );
    }

    if (!photoId) {
      return NextResponse.json({ success: false, error: 'Photo ID is required.' }, { status: 400 });
    }

    serverFacilityPhotos = serverFacilityPhotos.filter(p => p.id !== photoId);

    return NextResponse.json({
      success: true,
      message: 'Photo deleted from facility gallery.'
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to delete photo.' },
      { status: 500 }
    );
  }
}
