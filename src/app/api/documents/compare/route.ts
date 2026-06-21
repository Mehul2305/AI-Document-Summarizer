import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { documentAId, documentBId } = await req.json();

    if (!documentAId || !documentBId) {
      return NextResponse.json({ error: 'Both document IDs are required' }, { status: 400 });
    }

    const [docA, docB] = await Promise.all([
      db.document.findUnique({ where: { id: documentAId } }),
      db.document.findUnique({ where: { id: documentBId } }),
    ]);

    if (!docA || !docB) {
      return NextResponse.json({ error: 'One or both documents not found' }, { status: 404 });
    }

    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    const maxLen = 6000;
    const contentA = docA.content.substring(0, maxLen);
    const contentB = docB.content.substring(0, maxLen);

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: 'You are an expert document analyst. Compare two documents and provide a detailed analysis. Format your response with clear sections: SIMILARITIES, DIFFERENCES, and ANALYSIS. Use bullet points for clarity.',
        },
        {
          role: 'user',
          content: `Compare these two documents:\n\n--- Document A: "${docA.title}" ---\n${contentA}\n\n--- Document B: "${docB.title}" ---\n${contentB}\n\nProvide a structured comparison with similarities, differences, and overall analysis.`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    const analysis = completion.choices[0]?.message?.content || 'Failed to generate comparison.';

    await db.comparison.create({
      data: {
        documentAId,
        documentBId,
        similarities: '[]',
        differences: '[]',
        analysis,
      },
    });

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Error comparing documents:', error);
    return NextResponse.json({ error: 'Failed to compare documents' }, { status: 500 });
  }
}
