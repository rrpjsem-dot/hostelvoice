import { NextResponse } from 'next/server';
import { queryManagementData, generateExecutiveHealthReport } from '@/lib/aiService';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action = 'query', query = 'Overview', hostelData } = body;

    if (action === 'report') {
      const data = await generateExecutiveHealthReport(hostelData || {});
      return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
    }

    const data = await queryManagementData(query, hostelData || {
      totalStudents: 214,
      totalRooms: 120,
      complaints: [],
      fees: [],
      units: []
    });

    return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (error: any) {
    console.error('Ask Data API Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process management data query' },
      { status: 500 }
    );
  }
}
