import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { documentId, questionCount = 5 } = await req.json();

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
          content: 'You are an expert educator and quiz creator. Generate quiz questions based on document content. You MUST respond with valid JSON only - no markdown, no code blocks, no extra text.',
        },
        {
          role: 'user',
          content: `Generate ${questionCount} multiple-choice questions based on this document. Return ONLY a valid JSON array. Each question should have: "question" (string), "options" (array of 4 strings), "correctAnswer" (number 0-3, index of correct option), "explanation" (string explaining the correct answer).\n\nDocument: "${document.title}"\n\nContent:\n${content}`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    let questions: Array<{ question: string; options: string[]; correctAnswer: number; explanation: string }> = [];
    const responseText = completion.choices[0]?.message?.content || '';

    try {
      // Clean up response - remove markdown code blocks if present
      const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      questions = JSON.parse(cleaned);
    } catch {
      questions = [
        {
          question: 'Error parsing quiz questions. Please try again.',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 0,
          explanation: 'The quiz generation encountered an error.',
        },
      ];
    }

    await db.quiz.create({
      data: {
        documentId,
        questions: JSON.stringify(questions),
      },
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('Error generating quiz:', error);
    return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 });
  }
}
