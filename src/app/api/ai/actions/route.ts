import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { aiGenerateObject } from '@/lib/ai/client';
import { readConversation } from '@/lib/storage/conversations';
import { getIndexEntry } from '@/lib/storage/index';
import { createClient } from '@/lib/supabase/server';
import { EXTRACT_ACTIONS_SYSTEM, buildExtractActionsPrompt } from '@/lib/ai/prompts/extractActions';

const InputSchema = z.object({
  conversationId: z.string().min(1),
});

const ActionsSchema = z.object({
  actions: z.array(z.string()).max(10),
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

  const result = await aiGenerateObject(
    buildExtractActionsPrompt(conversation.title, messagesPreview),
    ActionsSchema,
    EXTRACT_ACTIONS_SYSTEM,
  );

  // Persist to Supabase
  const supabase = await createClient();

  // Clear existing actions for this conversation, then insert new ones
  await supabase
    .from('conversation_actions')
    .delete()
    .eq('conversation_id', conversationId);

  if (result.actions.length > 0) {
    await supabase
      .from('conversation_actions')
      .insert(
        result.actions.map((action) => ({
          conversation_id: conversationId,
          action_text: action,
        })),
      );
  }

  return NextResponse.json({ conversationId, actions: result.actions });
}
