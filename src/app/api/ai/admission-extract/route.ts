import { NextResponse } from 'next/server';
import { parseStudentAdmissionDoc } from '@/lib/aiService';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fileName, fileContent, base64Data, mimeType, existingStudents } = body;

    const data = await parseStudentAdmissionDoc({
      fileName,
      fileContent,
      base64Data,
      mimeType,
      existingStudents: Array.isArray(existingStudents) ? existingStudents : [],
    });

    return NextResponse.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (error: any) {
    console.error('Admission Extract API Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to extract admission document details' },
      { status: 500 }
    );
  }
}
