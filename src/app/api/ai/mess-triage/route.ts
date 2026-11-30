import { NextResponse } from 'next/server';
import { clusterMessComplaints, calculateFoodRations } from '@/lib/aiService';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action = 'cluster', complaints, rationParams } = body;

    if (action === 'rations') {
      const data = await calculateFoodRations(rationParams || {
        activeHeadcount: 220,
        approvedLeaves: 44,
        dayOfWeek: 'Friday',
        mealType: 'dinner',
        menuItems: ['Steamed Rice', 'Tadka Dal', 'Mixed Veg Curry', 'Rotis']
      });
      return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
    }

    const data = await clusterMessComplaints(Array.isArray(complaints) ? complaints : []);
    return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (error: any) {
    console.error('Mess Triage API Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process mess complaint triage' },
      { status: 500 }
    );
  }
}
