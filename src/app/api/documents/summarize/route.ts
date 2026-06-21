import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const SUMMARY_PROMPTS: Record<string, string> = {
  short: 'Provide a brief 2-3 sentence summary of the following document. Be concise and capture the essence.',
  medium: 'Provide a medium-length summary (1-2 paragraphs) covering the key points and main ideas of this document.',
  detailed: 'Provide a comprehensive, detailed summary of this document. Break it down into sections with clear explanations of each major point.',
  executive: 'Provide an executive summary of this document suitable for business leaders. Focus on key decisions, metrics, recommendations, and strategic implications. Use professional business language.',
  bullet: 'Summarize this document as a structured list of bullet points. Organize by themes or sections. Make it scannable and clear.',
  action_items: 'Extract and summarize all action items, tasks, decisions, and next steps from this document. List them as clear, actionable items.',
  key_insights: 'Identify and explain the key insights, findings, and important takeaways from this document. Focus on what matters most.',
};

const LANGUAGE_INSTRUCTIONS: Record<string, string> = {
  english: '',
  hindi: 'Write the summary in Hindi.',
  kannada: 'Write the summary in Kannada.',
  spanish: 'Write the summary in Spanish.',
  french: 'Write the summary in French.',
  german: 'Write the summary in German.',
  japanese: 'Write the summary in Japanese.',
};

const AUDIENCE_INSTRUCTIONS: Record<string, string> = {
  beginner: 'Explain in simple terms suitable for a beginner with no prior knowledge of the topic.',
  student: 'Write at a level appropriate for a university student studying this subject.',
  engineer: 'Use technical language and detail appropriate for a software engineer or technical professional.',
  executive: 'Write for a C-level executive - focus on business impact, ROI, and strategic implications.',
  researcher: 'Write for an academic researcher - include methodology, data points, and scholarly analysis.',
  general: '',
};

export async function POST(req: NextRequest) {
  try {
    const { documentId, type, language, audience } = await req.json();

    if (!documentId || !type) {
      return NextResponse.json({ error: 'documentId and type are required' }, { status: 400 });
    }

    const document = await db.document.findUnique({ where: { id: documentId } });
    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    const systemPrompt = `You are an expert document analyst and summarizer. You create clear, accurate, and well-structured summaries.`;

    const summaryPrompt = SUMMARY_PROMPTS[type] || SUMMARY_PROMPTS.medium;
    const langInstruction = LANGUAGE_INSTRUCTIONS[language] || '';
    const audienceInstruction = AUDIENCE_INSTRUCTIONS[audience] || '';

    // Truncate content if too long (roughly 12000 chars to stay within token limits)
    const maxContentLength = 12000;
    const contentToSummarize = document.content.length > maxContentLength
      ? document.content.substring(0, maxContentLength) + '\n\n[Content truncated for processing]'
      : document.content;

    const userMessage = `${summaryPrompt}\n\nDocument Title: ${document.title}\n\nDocument Content:\n${contentToSummarize}\n\n${langInstruction}\n${audienceInstruction}`.trim();

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      thinking: { type: 'disabled' },
    });

    const summaryContent = completion.choices[0]?.message?.content || 'Failed to generate summary.';

    const summary = await db.summary.create({
      data: {
        documentId,
        type,
        language: language || 'english',
        audience: audience || 'general',
        content: summaryContent,
        tokenCount: Math.ceil(summaryContent.length / 4),
      },
    });

    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Error generating summary:', error);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
