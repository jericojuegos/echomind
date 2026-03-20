import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { aiGenerateText } from '@/lib/ai/client';
import { createClient } from '@/lib/supabase/server';
import { generateEmbedding } from '@/lib/ai/embeddings';
import { readConversation, conversationExists } from '@/lib/storage/conversations';
import { ASK_BRAIN_SYSTEM, buildAskBrainPrompt } from '@/lib/ai/prompts/askBrain';

const InputSchema = z.object({
  question: z.string().min(1).max(2000),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = InputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.issues },
      { status: 400 },
    );
  }

  const { question } = parsed.data;

  // 1. Embed the question
  const queryEmbedding = await generateEmbedding(question);

  // 2. Semantic search for relevant conversations
  const supabase = await createClient();
  const { data: matches, error } = await supabase.rpc('match_conversations', {
    query_embedding: JSON.stringify(queryEmbedding),
    match_threshold: 0.3,
    match_count: 5,
  });

  if (error) {
    return NextResponse.json(
      { error: 'Semantic search failed', details: error.message },
      { status: 500 },
    );
  }

  if (!matches || matches.length === 0) {
    return NextResponse.json({
      answer: 'I couldn\'t find any relevant conversations in your memory to answer this question. Try importing and embedding more conversations first.',
      sources: [],
    });
  }

  // 3. Fetch full conversation content for context
  const contexts: { title: string; preview: string; similarity: number; conversationId: string }[] = [];

  for (const match of matches as { conversation_id: string; similarity: number; content_preview: string }[]) {
    if (conversationExists(match.conversation_id)) {
      const conversation = readConversation(match.conversation_id);
      const preview = conversation.messages
        .slice(0, 8)
        .map((m) => `${m.role}: ${m.content.slice(0, 400)}`)
        .join('\n');

      contexts.push({
        title: conversation.title,
        preview,
        similarity: match.similarity,
        conversationId: match.conversation_id,
      });
    }
  }

  if (contexts.length === 0) {
    return NextResponse.json({
      answer: 'Found matching embeddings but the conversation files are no longer available locally.',
      sources: [],
    });
  }

  // 4. Generate AI answer with RAG context
  const answer = await aiGenerateText(
    buildAskBrainPrompt(question, contexts),
    ASK_BRAIN_SYSTEM,
  );

  return NextResponse.json({
    answer,
    sources: contexts.map((c) => ({
      title: c.title,
      conversationId: c.conversationId,
      similarity: c.similarity,
    })),
  });
}
