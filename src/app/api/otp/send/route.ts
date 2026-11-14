import { NextRequest, NextResponse } from 'next/server';
import { sendRealEmail, dispatchRealOtp, GatewayConfig } from '@/lib/realDelivery';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      phone, 
      email, 
      otp, 
      userName = 'Resident', 
      config = {} 
    } = body;

    if (!email && !phone) {
      return NextResponse.json(
        { success: false, message: 'Registered email address must be provided' },
        { status: 400 }
      );
    }

    const generatedOtp = otp || Math.floor(100000 + Math.random() * 900000).toString();
    const cleanEmail = (email || '').trim().toLowerCase();

    // If email is provided, dispatch real email
    if (cleanEmail) {
      console.log(`[REAL OTP EMAIL DISPATCH] Dispatching OTP email to: ${cleanEmail}`);
      const emailResult = await sendRealEmail(
        cleanEmail,
        generatedOtp,
        userName,
        config as GatewayConfig
      );

      // If phone is also provided, format companion SMS/WA links
      let smsResult: any = undefined;
      if (phone) {
        try {
          const { sendRealSms } = await import('@/lib/realDelivery');
          smsResult = await sendRealSms(phone, generatedOtp, userName, config as GatewayConfig);
        } catch (e) {}
      }

      return NextResponse.json({
        success: emailResult.delivered,
        message: emailResult.log,
        data: {
          otp: generatedOtp,
          recipientEmail: cleanEmail,
          emailResult,
          smsResult,
          logs: [emailResult.log, ...(smsResult?.log ? [smsResult.log] : [])]
        }
      });
    }

    // Fallback if only phone provided
    const cleanPhone = phone || '+91 98765 43210';
    const fallbackResult = await dispatchRealOtp(
      cleanPhone, 
      'user@hostel.edu', 
      generatedOtp, 
      userName, 
      config as GatewayConfig
    );

    return NextResponse.json({
      success: fallbackResult.success,
      message: fallbackResult.logs.join(' | '),
      data: fallbackResult
    });
  } catch (error: any) {
    console.error('Error dispatching real OTP email:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to dispatch real OTP email' },
      { status: 500 }
    );
  }
}
