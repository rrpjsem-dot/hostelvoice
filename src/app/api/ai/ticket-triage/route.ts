import { NextResponse } from 'next/server';
import { 
  triageMaintenanceTicket, 
  detectSystemicFaults, 
  generateWardenDailyBriefing 
} from '@/lib/aiService';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action = 'triage', ticket, complaints, occupancy, fees } = body;

    if (action === 'systemic') {
      const data = await detectSystemicFaults(Array.isArray(complaints) ? complaints : []);
      return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
    }

    if (action === 'briefing') {
      const data = await generateWardenDailyBriefing(
        Array.isArray(complaints) ? complaints : [],
        occupancy || { totalRooms: 120, totalStudents: 214 },
        fees || { totalPending: 164750 }
      );
      return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
    }

    const data = await triageMaintenanceTicket(ticket || {
      title: 'General Maintenance Request',
      description: 'Resident reported defect.'
    });

    return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (error: any) {
    console.error('Ticket Triage API Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to triage maintenance ticket' },
      { status: 500 }
    );
  }
}
