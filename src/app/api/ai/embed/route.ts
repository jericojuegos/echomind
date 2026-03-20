import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { readConversation } from '@/lib/storage/conversations';
import { getIndexEntry } from '@/lib/storage/index';
import { createClient } from '@/lib/supabase/server';
import { generateEmbedding, prepareForEmbedding } from '@/lib/ai/embeddings';

const InputSchema = z.object({
  conversationId: z.string().min(1),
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

  const { conversationId } = parsed.data;
  const entry = getIndexEntry(conversationId);
  if (!entry) {
    return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
  }

  const conversation = readConversation(conversationId);
  const text = prepareForEmbedding(conversation.title, conversation.messages);
  const embedding = await generateEmbedding(text);

  // Persist to Supabase
  const supabase = await createClient();
  await supabase
    .from('conversation_embeddings')
    .upsert(
      {
        conversation_id: conversationId,
        embedding: JSON.stringify(embedding),
        content_preview: text.slice(0, 500),
      },
      { onConflict: 'conversation_id' },
    );

  return NextResponse.json({
    conversationId,
    dimensions: embedding.length,
    preview: text.slice(0, 200),
  });
}
