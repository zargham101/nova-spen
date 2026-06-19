import { NextRequest, NextResponse } from 'next/server';
import { getSuggestion } from '@/lib/categorizer';

// POST /api/categorize
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { note } = body;

    if (!note || typeof note !== 'string' || note.trim().length < 1) {
      return NextResponse.json({ error: 'Note text is required' }, { status: 400 });
    }

    const result = await getSuggestion(note);
    return NextResponse.json(result);
  } catch (error) {
    console.error('POST /api/categorize error:', error);
    return NextResponse.json({ predicted_category: null, confidence: 0 });
  }
}
