import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { aiGenerateText } from '@/lib/ai/client';
import { readConversation } from '@/lib/storage/conversations';
import { getIndexEntry } from '@/lib/storage/index';
import { createClient } from '@/lib/supabase/server';
import { SUMMARIZE_SYSTEM, buildSummarizePrompt } from '@/lib/ai/prompts/summarize';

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
  const messagesPreview = conversation.messages
    .map((m) => `${m.role}: ${m.content.slice(0, 800)}`)
    .join('\n\n');

  const summary = await aiGenerateText(
    buildSummarizePrompt(conversation.title, messagesPreview),
    SUMMARIZE_SYSTEM,
  );

  // Persist to Supabase
  const supabase = await createClient();
  await supabase
    .from('conversation_summaries')
    .upsert(
      { conversation_id: conversationId, summary },
      { onConflict: 'conversation_id' },
    );

  return NextResponse.json({ conversationId, summary });
}
