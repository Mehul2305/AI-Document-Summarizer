import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { documentIds, analysisType = 'combined_summary' } = await req.json();

    if (!documentIds || !Array.isArray(documentIds) || documentIds.length === 0) {
      return NextResponse.json({ error: 'At least one document ID is required' }, { status: 400 });
    }

    const documents = await db.document.findMany({
      where: { id: { in: documentIds } },
    });

    if (documents.length === 0) {
      return NextResponse.json({ error: 'No documents found' }, { status: 404 });
    }

    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    const maxLen = 4000;
    const docSummaries = documents
      .map((doc) => {
        const content = doc.content.substring(0, maxLen);
        return `--- ${doc.title} (${doc.fileType.toUpperCase()}, ${doc.wordCount} words) ---\n${content}`;
      })
      .join('\n\n');

    const prompts: Record<string, string> = {
      combined_summary: 'Provide a comprehensive combined summary of all these documents. Identify common themes, unique insights from each, and overall conclusions.',
      cross_analysis: 'Perform a cross-document analysis. Identify: common patterns, contradictions between documents, complementary information, and unique insights from each document.',
      insights: 'Analyze these documents and extract: hidden patterns, key trends, actionable recommendations, potential risks, and strategic insights.',
    };

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: 'You are an expert document analyst performing multi-document intelligence analysis. Provide structured, insightful analysis with clear headings and bullet points.',
        },
        {
          role: 'user',
          content: `${prompts[analysisType] || prompts.combined_summary}\n\nDocuments:\n${docSummaries}`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    const analysis = completion.choices[0]?.message?.content || 'Failed to generate analysis.';

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Error in multi-doc analysis:', error);
    return NextResponse.json({ error: 'Failed to analyze documents' }, { status: 500 });
  }
}
