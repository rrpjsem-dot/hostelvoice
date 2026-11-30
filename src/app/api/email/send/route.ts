import { NextRequest, NextResponse } from 'next/server';
import {
  sendRealCustomEmail,
  sendRealSms,
  buildGoogleDocInvitationHtml,
  buildCredentialsEmailHtml,
  GatewayConfig
} from '@/lib/realDelivery';
import { DEFAULT_TENANT_ID, extractAuthContext } from '@/lib/rbac';
import { getHostelForTenant } from '@/lib/serverStore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const auth = extractAuthContext(req, body);
    const tenantHostel = getHostelForTenant(auth.tenantId || body.tenantId || DEFAULT_TENANT_ID);

    const {
      type = 'google_doc_invitation', // 'google_doc_invitation' | 'credentials' | 'room_allocation' | 'fee_reminder' | 'ticket_update' | 'custom'
      email,
      phone,
      studentName = 'Resident Student',
      roomNumber = '101',
      block = 'Block-A',
      googleDocUrl = 'https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZj2x-Onboarding-Sample/edit?usp=sharing',
      loginId = 'STU-101',
      passwordDob = '2005-04-12',
      feeAmount = 37000,
      receiptNumber = 'RCP-2026-0001',
      ticketNumber = 'HV-2026-101',
      ticketStatus = 'resolved',
      ticketTitle = 'Maintenance Request',
      dueDate = '2026-12-15',
      subject: customSubject,
      html: customHtml,
      config = {},
      officialEmail: payloadOfficialEmail,
      officialWhatsappNumber: payloadOfficialWhatsapp
    } = body;

    if (!email && !phone) {
      return NextResponse.json(
        { success: false, message: 'Either email address or phone number must be provided.' },
        { status: 400 }
      );
    }

    const officialEmail =
      payloadOfficialEmail ||
      tenantHostel.officialEmail ||
      tenantHostel.official_email ||
      tenantHostel.wardenEmail ||
      'warden@sirmvit.edu';

    const officialWhatsapp =
      payloadOfficialWhatsapp ||
      tenantHostel.officialWhatsappNumber ||
      tenantHostel.official_whatsapp_number ||
      tenantHostel.wardenContact ||
      '+91 98555 66778';

    const hostelName = tenantHostel.name || 'Sir M. Visvesvaraya Institute of Technology Hostel';
    const wardenName = tenantHostel.wardenName || 'Dr. Vikram Malhotra';

    const logs: string[] = [];
    let emailSubject = customSubject || '';
    let emailHtml = customHtml || '';
    let smsMessage = '';

    if (type === 'google_doc_invitation') {
      emailSubject = customSubject || `📋 Official Hostel Room Allocation & Onboarding — Room ${roomNumber} (${block})`;
      emailHtml = customHtml || buildGoogleDocInvitationHtml({
        studentName,
        roomNumber,
        block,
        googleDocUrl,
        wardenName,
        hostelName,
        officialEmail,
        officialWhatsappNumber: officialWhatsapp
      });
      smsMessage = `[${hostelName}] Room ${roomNumber} (${block}) allocated by ${wardenName}. Complete onboarding: ${googleDocUrl}. Official Helpdesk: ${officialWhatsapp} / ${officialEmail}`;
    } else if (type === 'credentials') {
      emailSubject = customSubject || `🎓 Official Hostel Admission & Credentials — Room ${roomNumber} (${block})`;
      emailHtml = customHtml || buildCredentialsEmailHtml({
        studentName,
        roomNumber,
        block,
        loginUsername: loginId,
        loginPasswordDob: passwordDob,
        feeAmountPaid: feeAmount,
        receiptNumber,
        hostelName,
        officialEmail,
        officialWhatsappNumber: officialWhatsapp
      });
      smsMessage = `[${hostelName}] Admission approved! Login ID: ${loginId}, Password: ${passwordDob}. Room ${roomNumber} (${block}). Receipt: ${receiptNumber}. Support WhatsApp: ${officialWhatsapp} | Email: ${officialEmail}`;
    } else if (type === 'room_allocation') {
      emailSubject = customSubject || `🏠 Smart Room Allocation Confirmed — Room ${roomNumber} (${block})`;
      emailHtml = customHtml || `
        <div style="font-family: Segoe UI, Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
          <div style="background: #1e3a8a; color: #fff; padding: 20px 24px;">
            <h2 style="margin: 0; font-size: 18px;">${hostelName}</h2>
            <p style="margin: 4px 0 0; font-size: 12px; color: #bfdbfe;">Room & Bed Allotment Notice</p>
          </div>
          <div style="padding: 24px; color: #334155; font-size: 14px;">
            <p>Dear <strong>${studentName}</strong>,</p>
            <p>You have been allocated <strong>Room ${roomNumber} (${block})</strong> by Warden ${wardenName}.</p>
            <p style="font-size: 12px; color: #64748b;">Reply to: <strong>${officialEmail}</strong> &bull; Official WhatsApp: <strong>${officialWhatsapp}</strong></p>
          </div>
        </div>
      `;
      smsMessage = `[${hostelName}] Room Allocation Confirmed: Dear ${studentName}, your allotted room is Room ${roomNumber} (${block}). Contact Office WhatsApp: ${officialWhatsapp} or Email: ${officialEmail}`;
    } else if (type === 'fee_reminder') {
      emailSubject = customSubject || `💳 Hostel Fee Reminder — Balance ₹${Number(feeAmount).toLocaleString('en-IN')} Due (${dueDate})`;
      emailHtml = customHtml || `
        <div style="font-family: Segoe UI, Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
          <div style="background: #991b1b; color: #fff; padding: 20px 24px;">
            <h2 style="margin: 0; font-size: 18px;">${hostelName} — Fee Reminder</h2>
          </div>
          <div style="padding: 24px; color: #334155; font-size: 14px;">
            <p>Dear <strong>${studentName}</strong>,</p>
            <p>This is a friendly reminder regarding your outstanding hostel fee balance of <strong>INR ${Number(feeAmount).toLocaleString('en-IN')}</strong> due by <strong>${dueDate}</strong>.</p>
            <p style="font-size: 12px; color: #64748b;">Queries? Reply to <strong>${officialEmail}</strong> or message WhatsApp <strong>${officialWhatsapp}</strong>.</p>
          </div>
        </div>
      `;
      smsMessage = `[${hostelName}] Fee Reminder: Dear ${studentName}, pending hostel fee INR ${feeAmount} is due by ${dueDate}. Pay in Student Portal. Helpdesk WhatsApp: ${officialWhatsapp} | Email: ${officialEmail}`;
    } else if (type === 'ticket_update') {
      emailSubject = customSubject || `🔧 Maintenance Ticket #${ticketNumber} Update — ${String(ticketStatus).toUpperCase()}`;
      emailHtml = customHtml || `
        <div style="font-family: Segoe UI, Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
          <div style="background: #0f766e; color: #fff; padding: 20px 24px;">
            <h2 style="margin: 0; font-size: 18px;">${hostelName} — Grievance / Ticket Update</h2>
          </div>
          <div style="padding: 24px; color: #334155; font-size: 14px;">
            <p>Dear <strong>${studentName}</strong>,</p>
            <p>Ticket <strong>#${ticketNumber}</strong> ("${ticketTitle}") is now marked as <strong>${String(ticketStatus).toUpperCase()}</strong>.</p>
            <p style="font-size: 12px; color: #64748b;">Reply to: <strong>${officialEmail}</strong> &bull; Official WhatsApp: <strong>${officialWhatsapp}</strong></p>
          </div>
        </div>
      `;
      smsMessage = `[${hostelName}] Ticket #${ticketNumber} (${ticketTitle}) status updated to ${String(ticketStatus).toUpperCase()}. Contact WhatsApp: ${officialWhatsapp} | Email: ${officialEmail}`;
    } else {
      smsMessage = customSubject || `[${hostelName}] Notice from Hostel Administration. Support: ${officialWhatsapp} / ${officialEmail}`;
    }

    const mergedGatewayConfig: GatewayConfig = {
      ...(config as GatewayConfig),
      replyTo: officialEmail,
      officialEmail,
      officialWhatsappNumber: officialWhatsapp
    };

    // 1. Send Real Email with official_email as Reply-To / Sender contact
    let emailResult = {
      attempted: false,
      delivered: false,
      provider: 'None',
      recipient: email || '',
      replyTo: officialEmail,
      previewUrl: undefined as string | undefined,
      messageId: undefined as string | undefined,
      error: undefined as string | undefined
    };

    if (email) {
      emailResult.attempted = true;
      const res = await sendRealCustomEmail(
        email,
        emailSubject,
        emailHtml,
        smsMessage,
        studentName,
        mergedGatewayConfig
      );
      emailResult.delivered = res.delivered;
      emailResult.provider = res.provider;
      emailResult.messageId = res.messageId;
      emailResult.previewUrl = res.previewUrl;
      emailResult.error = res.error;
      logs.push(res.log);
    }

    // 2. Route WhatsApp notification templates & links using student's number & hostel's official_whatsapp_number
    const cleanPhone = phone || officialWhatsapp;
    const smsRes = await sendRealSms(cleanPhone, 'AUTH', studentName, mergedGatewayConfig);

    const studentDigits = cleanPhone.replace(/[^0-9]/g, '');
    const studentPhoneParam = studentDigits.length === 10 ? `91${studentDigits}` : studentDigits;

    const hostelWaDigits = officialWhatsapp.replace(/[^0-9]/g, '');
    const hostelWaParam = hostelWaDigits.length === 10 ? `91${hostelWaDigits}` : hostelWaDigits;

    const waDirectLink = `https://api.whatsapp.com/send?phone=${studentPhoneParam}&text=${encodeURIComponent(smsMessage)}`;
    const hostelOfficialWaLink = `https://api.whatsapp.com/send?phone=${hostelWaParam}&text=${encodeURIComponent(smsMessage)}`;
    const smsDirectLink = `sms:${studentPhoneParam}?body=${encodeURIComponent(smsMessage)}`;

    const smsResult = {
      attempted: true,
      delivered: smsRes.delivered,
      provider: smsRes.provider,
      recipient: cleanPhone,
      routedFromWhatsapp: officialWhatsapp,
      status: smsRes.status,
      waDirectLink,
      hostelOfficialWaLink,
      smsDirectLink
    };
    logs.push(`[WHATSAPP ROUTED VIA ${officialWhatsapp}] ${smsRes.log}`);

    return NextResponse.json({
      success: true,
      message: `Dispatched using Reply-To ${officialEmail} & WhatsApp ${officialWhatsapp}`,
      data: {
        emailResult,
        smsResult,
        officialEmail,
        officialWhatsappNumber: officialWhatsapp,
        googleDocUrl,
        logs
      }
    });
  } catch (error: any) {
    console.error('Error dispatching notification:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to dispatch notification' },
      { status: 500 }
    );
  }
}
