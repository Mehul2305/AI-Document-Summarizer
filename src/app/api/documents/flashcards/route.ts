import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { documentId, cardCount = 10 } = await req.json();

    if (!documentId) {
      return NextResponse.json({ error: 'documentId is required' }, { status: 400 });
    }

    const document = await db.document.findUnique({ where: { id: documentId } });
    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    const maxLen = 8000;
    const content = document.content.substring(0, maxLen);

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: 'You are an expert educator and study material creator. Generate flashcards for studying. You MUST respond with valid JSON only.',
        },
        {
          role: 'user',
          content: `Generate ${cardCount} study flashcards based on this document. Return ONLY a valid JSON array. Each card should have: "front" (question or concept on front), "back" (answer or explanation on back), "difficulty" (either "easy", "medium", or "hard").\n\nDocument: "${document.title}"\n\nContent:\n${content}`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    let cards: Array<{ front: string; back: string; difficulty: string }> = [];
    const responseText = completion.choices[0]?.message?.content || '';

    try {
      const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      cards = JSON.parse(cleaned);
    } catch {
      cards = [
        {
          front: 'Error generating flashcards',
          back: 'Please try again.',
          difficulty: 'easy',
        },
      ];
    }

    await db.flashcardSet.create({
      data: {
        documentId,
        title: `Flashcards for ${document.title}`,
        cards: JSON.stringify(cards),
      },
    });

    return NextResponse.json({ cards });
  } catch (error) {
    console.error('Error generating flashcards:', error);
    return NextResponse.json({ error: 'Failed to generate flashcards' }, { status: 500 });
  }
}
