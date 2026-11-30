import { NextRequest, NextResponse } from 'next/server';
import { enforceRBAC, extractAuthContext } from '@/lib/rbac';
import { getHostelForTenant, updateHostelForTenant } from '@/lib/serverStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateInternationalPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed.startsWith('+')) return false;
  const digits = trimmed.replace(/[^0-9]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

/**
 * GET /api/hostel/communication
 * Returns configured official WhatsApp number and official email for the active tenant.
 */
export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  const hostel = getHostelForTenant(auth.tenantId);

  return NextResponse.json({
    success: true,
    tenantId: auth.tenantId,
    data: {
      officialWhatsappNumber: hostel.officialWhatsappNumber || hostel.wardenContact,
      official_whatsapp_number: hostel.officialWhatsappNumber || hostel.wardenContact,
      officialEmail: hostel.officialEmail || hostel.wardenEmail,
      official_email: hostel.officialEmail || hostel.wardenEmail
    }
  });
}

async function handleSaveCommunication(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);
    const rbac = enforceRBAC(auth, ['WARDEN']);
    if (!rbac.ok) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.status });
    }

    const whatsapp = String(body.officialWhatsappNumber || body.official_whatsapp_number || '').trim();
    const email = String(body.officialEmail || body.official_email || '').trim().toLowerCase();

    if (!validateInternationalPhone(whatsapp)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed: Official WhatsApp Number must include a country code (e.g. +91 98555 66778).'
        },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed: Please provide a valid Official Hostel Email address.'
        },
        { status: 400 }
      );
    }

    const updated = updateHostelForTenant(auth.tenantId, {
      officialWhatsappNumber: whatsapp,
      official_whatsapp_number: whatsapp,
      officialEmail: email,
      official_email: email,
      wardenContact: whatsapp,
      wardenEmail: email
    });

    return NextResponse.json({
      success: true,
      message: 'Hostel Communication Settings updated successfully.',
      data: {
        officialWhatsappNumber: updated.officialWhatsappNumber,
        official_whatsapp_number: updated.officialWhatsappNumber,
        officialEmail: updated.officialEmail,
        official_email: updated.officialEmail
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update hostel communication settings' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return handleSaveCommunication(req);
}

export async function PATCH(req: NextRequest) {
  return handleSaveCommunication(req);
}
