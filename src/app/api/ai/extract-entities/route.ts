import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { aiGenerateObject } from '@/lib/ai/client';
import { readConversation } from '@/lib/storage/conversations';
import { getIndexEntry } from '@/lib/storage/index';
import { createClient } from '@/lib/supabase/server';
import { EXTRACT_ENTITIES_SYSTEM, buildExtractEntitiesPrompt } from '@/lib/ai/prompts/extractEntities';

const InputSchema = z.object({
  conversationId: z.string().min(1),
});

const EntitySchema = z.object({
  entities: z.array(z.object({
    label: z.string(),
    type: z.enum(['person', 'tool', 'concept']),
  })).min(1).max(15),
  relationships: z.array(z.object({
    source: z.string(),
    target: z.string(),
    relationship: z.enum(['uses', 'discusses', 'mentions', 'involves', 'related_to']),
  })),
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
    buildExtractEntitiesPrompt(conversation.title, messagesPreview),
    EntitySchema,
    EXTRACT_ENTITIES_SYSTEM,
  );

  const supabase = await createClient();

  // 1. Create conversation node
  await supabase
    .from('graph_nodes')
    .upsert(
      {
        label: conversation.title.toLowerCase().slice(0, 100),
        type: 'conversation',
        conversation_id: conversationId,
        metadata: {
          platform: conversation.platform,
          date: conversation.conversationDate,
          title: conversation.title,
        },
      },
      { onConflict: 'label,type' },
    );

  // 2. Upsert entity nodes
  for (const entity of result.entities) {
    await supabase
      .from('graph_nodes')
      .upsert(
        {
          label: entity.label.toLowerCase(),
          type: entity.type,
          conversation_id: conversationId,
        },
        { onConflict: 'label,type' },
      );
  }

  // 3. Create edges between entities
  for (const rel of result.relationships) {
    const { data: sourceNode } = await supabase
      .from('graph_nodes')
      .select('id')
      .eq('label', rel.source.toLowerCase())
      .single();

    const { data: targetNode } = await supabase
      .from('graph_nodes')
      .select('id')
      .eq('label', rel.target.toLowerCase())
      .single();

    if (sourceNode && targetNode) {
      await supabase
        .from('graph_edges')
        .upsert(
          {
            source_id: sourceNode.id,
            target_id: targetNode.id,
            relationship: rel.relationship,
            conversation_id: conversationId,
          },
          { onConflict: 'source_id,target_id,relationship,conversation_id' },
        );
    }
  }

  return NextResponse.json({
    conversationId,
    entitiesExtracted: result.entities.length,
    relationshipsCreated: result.relationships.length,
  });
}
