import { NextResponse } from 'next/server';
import { generateAiResponse } from '@/lib/aiService';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, role, userName, context, history, geminiApiKey, model } = body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const aiText = await generateAiResponse({
      prompt: prompt.trim(),
      role: role || 'general',
      userName: userName || 'Hostel Member',
      context: context || {},
      history: Array.isArray(history) ? history : [],
      geminiApiKey: geminiApiKey || process.env.GEMINI_API_KEY,
      model: model || 'gemini-1.5-flash',
    });

    return NextResponse.json({
      success: true,
      response: aiText,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('AI Generation API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process AI generation request' },
      { status: 500 }
    );
  }
}
