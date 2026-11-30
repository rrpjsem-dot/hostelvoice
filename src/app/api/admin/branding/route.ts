import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_HOSTEL } from '@/lib/mockData';
import { extractAuthContext, enforceRBAC } from '@/lib/rbac';

// In-memory server state for branding (falls back to INITIAL_HOSTEL)
let serverBrandingState = {
  name: INITIAL_HOSTEL.name,
  trustName: INITIAL_HOSTEL.trustName,
  affiliation: INITIAL_HOSTEL.affiliation,
  website: INITIAL_HOSTEL.website,
  address: INITIAL_HOSTEL.address,
  emblemLogoUrl: INITIAL_HOSTEL.emblemLogoUrl,
  campusSliderImages: INITIAL_HOSTEL.campusSliderImages || [
    '/sirmvit_campus_hero.jpg',
    '/sirmvit_building.jpg',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=80'
  ],
  receiptConfig: INITIAL_HOSTEL.receiptConfig
};

/**
 * Helper to enforce Role-Based Access Control (RBAC)
 * Normalized across 'chief_warden', 'WARDEN', 'warden', WARDEN001, WARDEN-01.
 */
function isAuthorizedWarden(req: NextRequest, body?: any): boolean {
  const auth = extractAuthContext(req, body);
  const rbac = enforceRBAC(auth, ['WARDEN']);
  return rbac.ok;
}

/**
 * GET /api/admin/branding
 * Public read of current institutional branding, hero slider images, and receipt config.
 */
export async function GET() {
  return NextResponse.json({
    success: true,
    data: serverBrandingState
  });
}

/**
 * POST /api/admin/branding
 * Protected update of branding, hero slider photos, or fee receipt template.
 * Strictly requires Chief Warden authorization.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Enforce strict Warden-Only RBAC
    if (!isAuthorizedWarden(req, body)) {
      return NextResponse.json(
        { 
          success: false, 
          error: '403 Forbidden: Access denied. Only an authenticated Chief Warden can update institutional branding, slider media, or fee receipt templates.' 
        },
        { status: 403 }
      );
    }

    const { action, payload } = body;

    switch (action) {
      case 'update_branding': {
        serverBrandingState = {
          ...serverBrandingState,
          ...(payload.name && { name: payload.name }),
          ...(payload.trustName && { trustName: payload.trustName }),
          ...(payload.affiliation && { affiliation: payload.affiliation }),
          ...(payload.website && { website: payload.website }),
          ...(payload.address && { address: payload.address }),
          ...(payload.emblemLogoUrl && { emblemLogoUrl: payload.emblemLogoUrl })
        };
        break;
      }

      case 'add_slider_image': {
        if (!payload.url || typeof payload.url !== 'string') {
          return NextResponse.json({ success: false, error: 'Valid image URL is required' }, { status: 400 });
        }
        if (!serverBrandingState.campusSliderImages.includes(payload.url)) {
          serverBrandingState.campusSliderImages = [...serverBrandingState.campusSliderImages, payload.url];
        }
        break;
      }

      case 'remove_slider_image': {
        const idx = Number(payload.index);
        if (isNaN(idx) || idx < 0 || idx >= serverBrandingState.campusSliderImages.length) {
          return NextResponse.json({ success: false, error: 'Invalid image index' }, { status: 400 });
        }
        if (serverBrandingState.campusSliderImages.length <= 1) {
          return NextResponse.json({ success: false, error: 'At least one slide image must be retained.' }, { status: 400 });
        }
        serverBrandingState.campusSliderImages = serverBrandingState.campusSliderImages.filter((_, i) => i !== idx);
        break;
      }

      case 'reorder_slider_images': {
        const { fromIndex, toIndex } = payload;
        const list = [...serverBrandingState.campusSliderImages];
        if (fromIndex >= 0 && fromIndex < list.length && toIndex >= 0 && toIndex < list.length) {
          const [item] = list.splice(fromIndex, 1);
          list.splice(toIndex, 0, item);
          serverBrandingState.campusSliderImages = list;
        }
        break;
      }

      case 'reset_slider_defaults': {
        serverBrandingState.campusSliderImages = [
          '/sirmvit_campus_hero.jpg',
          '/sirmvit_building.jpg',
          'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80',
          'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=80'
        ];
        break;
      }

      case 'update_receipt_config': {
        serverBrandingState.receiptConfig = {
          ...serverBrandingState.receiptConfig,
          ...payload
        };
        break;
      }

      default:
        return NextResponse.json({ success: false, error: 'Invalid action specified' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Operation executed successfully by Chief Warden.',
      data: serverBrandingState
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Server error processing branding update' },
      { status: 500 }
    );
  }
}
