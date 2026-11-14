import { NextRequest, NextResponse } from 'next/server';
import { dispatchRealOtp, GatewayConfig } from '@/lib/realDelivery';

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

    if (!phone && !email) {
      return NextResponse.json(
        { success: false, message: 'Either phone number or email address must be provided' },
        { status: 400 }
      );
    }

    const generatedOtp = otp || Math.floor(100000 + Math.random() * 900000).toString();
    const cleanPhone = phone || '+91 98765 43210';
    const cleanEmail = email || 'student@hostel.edu';

    console.log(`[REAL OTP DISPATCH] Dispatching OTP to Phone: ${cleanPhone}, Email: ${cleanEmail}`);

    const result = await dispatchRealOtp(
      cleanPhone, 
      cleanEmail, 
      generatedOtp, 
      userName, 
      config as GatewayConfig
    );

    return NextResponse.json({
      success: true,
      message: `OTP dispatched to real channels: ${result.logs.join(' | ')}`,
      data: result
    });
  } catch (error: any) {
    console.error('Error dispatching real OTP:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to dispatch real OTP' },
      { status: 500 }
    );
  }
}
