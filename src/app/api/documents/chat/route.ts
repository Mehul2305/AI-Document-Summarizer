import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { documentId, message, history } = await req.json();

    if (!documentId || !message) {
      return NextResponse.json({ error: 'documentId and message are required' }, { status: 400 });
    }

    const document = await db.document.findUnique({ where: { id: documentId } });
    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    const maxContext = 8000;
    const docContent = document.content.length > maxContext
      ? document.content.substring(0, maxContext) + '\n\n[Content truncated]'
      : document.content;

    const systemPrompt = `You are an intelligent document assistant. You help users understand, analyze, and extract information from documents.

IMPORTANT: Answer questions based ONLY on the provided document content. If the answer is not in the document, say so clearly. Always cite specific parts of the document when possible.

Document Title: ${document.title}
Document Type: ${document.fileType.toUpperCase()}
Word Count: ${document.wordCount}

Document Content:
${docContent}`;

    const messages = [
      { role: 'assistant', content: systemPrompt },
    ];

    // Add conversation history (last 10 messages)
    if (history && Array.isArray(history)) {
      const recentHistory = history.slice(-10);
      for (const msg of recentHistory) {
        messages.push({ role: msg.role, content: msg.content });
      }
    }

    // Add current user message
    messages.push({ role: 'user', content: message });

    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    });

    const aiResponse = completion.choices[0]?.message?.content || 'I could not generate a response.';

    // Save messages to database
    await db.chatMessage.create({
      data: { documentId, role: 'user', content: message },
    });
    await db.chatMessage.create({
      data: { documentId, role: 'assistant', content: aiResponse },
    });

    return NextResponse.json({ response: aiResponse });
  } catch (error) {
    console.error('Error in chat:', error);
    return NextResponse.json({ error: 'Failed to process chat message' }, { status: 500 });
  }
}
