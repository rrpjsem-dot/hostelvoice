import { NextRequest, NextResponse } from 'next/server';
import { 
  sendRealCustomEmail, 
  sendRealSms, 
  buildGoogleDocInvitationHtml, 
  buildCredentialsEmailHtml, 
  GatewayConfig 
} from '@/lib/realDelivery';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      type = 'google_doc_invitation', // 'google_doc_invitation' | 'credentials' | 'custom'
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
      subject: customSubject,
      html: customHtml,
      config = {}
    } = body;

    if (!email && !phone) {
      return NextResponse.json(
        { success: false, message: 'Either email address or phone number must be provided.' },
        { status: 400 }
      );
    }

    const logs: string[] = [];
    let emailSubject = customSubject || '';
    let emailHtml = customHtml || '';
    let smsMessage = '';

    if (type === 'google_doc_invitation') {
      emailSubject = customSubject || `📋 Official Hostel Room Allocation & Google Document Onboarding — Room ${roomNumber} (${block})`;
      emailHtml = customHtml || buildGoogleDocInvitationHtml({
        studentName,
        roomNumber,
        block,
        googleDocUrl,
        wardenName: 'Dr. S. Kulkarni',
        hostelName: 'Aryabhata Central Engineering Hostel'
      });
      smsMessage = `HostelVoice Room Allocation: Dear ${studentName}, Room ${roomNumber} (${block}) has been allocated by Warden Dr. S. Kulkarni. Fill your 17-point Google Document here: ${googleDocUrl} for Fees Incharge verification.`;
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
        hostelName: 'Aryabhata Central Engineering Hostel'
      });
      smsMessage = `HostelVoice Credentials: Dear ${studentName}, your fee payment and onboarding have been verified by Fee Incharge Mr. Satish Chandra. Your Login ID is ${loginId} and Password is ${passwordDob}. Login at: http://localhost:3000`;
    }

    // 1. Send Real Email
    let emailResult = {
      attempted: false,
      delivered: false,
      provider: 'None',
      recipient: email || '',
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
        config as GatewayConfig
      );
      emailResult.delivered = res.delivered;
      emailResult.provider = res.provider;
      emailResult.messageId = res.messageId;
      emailResult.previewUrl = res.previewUrl;
      emailResult.error = res.error;
      logs.push(res.log);
    }

    // 2. Format SMS / WhatsApp Dispatch
    const cleanPhone = phone || '+91 98765 43210';
    const smsRes = await sendRealSms(cleanPhone, 'AUTH', studentName, config as GatewayConfig);
    
    // Override WhatsApp & SMS links with actual message
    const digitsOnly = cleanPhone.replace(/[^0-9]/g, '');
    const phoneParam = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
    const waDirectLink = `https://api.whatsapp.com/send?phone=${phoneParam}&text=${encodeURIComponent(smsMessage)}`;
    const smsDirectLink = `sms:${phoneParam}?body=${encodeURIComponent(smsMessage)}`;

    const smsResult = {
      attempted: true,
      delivered: smsRes.delivered,
      provider: smsRes.provider,
      recipient: cleanPhone,
      status: smsRes.status,
      waDirectLink,
      smsDirectLink
    };
    logs.push(smsRes.log);

    return NextResponse.json({
      success: true,
      message: `Dispatched to student channels: ${logs.join(' | ')}`,
      data: {
        emailResult,
        smsResult,
        googleDocUrl,
        logs
      }
    });
  } catch (error: any) {
    console.error('Error dispatching real email:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to dispatch email' },
      { status: 500 }
    );
  }
}
