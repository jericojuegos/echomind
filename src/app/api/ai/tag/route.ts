import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { aiGenerateObject } from '@/lib/ai/client';
import { readConversation } from '@/lib/storage/conversations';
import { getIndexEntry, upsertIndexEntry } from '@/lib/storage/index';
import { AUTO_TAG_SYSTEM, buildAutoTagPrompt } from '@/lib/ai/prompts/autoTag';

const InputSchema = z.object({
  conversationId: z.string().min(1),
});

const TagsSchema = z.object({
  tags: z.array(z.string()).min(1).max(8),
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
    .slice(0, 10)
    .map((m) => `${m.role}: ${m.content.slice(0, 500)}`)
    .join('\n\n');

  const result = await aiGenerateObject(
    buildAutoTagPrompt(conversation.title, messagesPreview),
    TagsSchema,
    AUTO_TAG_SYSTEM,
  );

  // Save tags to index
  upsertIndexEntry({ ...entry, tags: result.tags });

  return NextResponse.json({ conversationId, tags: result.tags });
}
