import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { readConversation, conversationExists } from '@/lib/storage/conversations';
import { getIndexEntry, upsertIndexEntry } from '@/lib/storage/index';

// --- GET /api/conversations/[id] — Single conversation ---

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!conversationExists(id)) {
    return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
  }

  const conversation = readConversation(id);
  return NextResponse.json(conversation);
}

// --- PATCH /api/conversations/[id] — Update tags + projectId ---

const PatchSchema = z.object({
  tags: z.array(z.string()).optional(),
  projectId: z.string().nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const indexEntry = getIndexEntry(id);
  if (!indexEntry) {
    return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
  }

  const body = await req.json();
  const parsed = PatchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.issues },
      { status: 400 },
    );
  }

  // Update mutable metadata in index (conversation file stays immutable)
  const updated = { ...indexEntry };
  if (parsed.data.tags !== undefined) {
    updated.tags = parsed.data.tags;
  }
  if (parsed.data.projectId !== undefined) {
    updated.projectId = parsed.data.projectId ?? undefined;
  }

  upsertIndexEntry(updated);

  return NextResponse.json(updated);
}
