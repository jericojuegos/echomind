import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { parseExport, detectPlatform } from '@/lib/parsers';
import { writeConversation, conversationExists } from '@/lib/storage/conversations';
import { readIndex, upsertIndexEntry, searchIndex } from '@/lib/storage/index';
import type { IndexEntry, Platform } from '@/shared/types/conversation';

// --- POST /api/conversations — Import pipeline ---

const ImportSchema = z.object({
  content: z.string().min(1, 'Content is required'),
  platform: z.enum(['claude', 'chatgpt', 'gemini']).optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = ImportSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.issues },
      { status: 400 },
    );
  }

  const { content, platform } = parsed.data;

  let detectedPlatform: Platform;
  try {
    detectedPlatform = platform ?? detectPlatform(content);
  } catch {
    return NextResponse.json(
      { error: 'Could not detect platform from file content' },
      { status: 400 },
    );
  }

  const conversations = parseExport(content, detectedPlatform);

  const results = conversations.map((conv) => {
    if (conversationExists(conv.id)) {
      return { id: conv.id, status: 'duplicate' as const, title: conv.title };
    }

    writeConversation(conv);

    const indexEntry: IndexEntry = {
      id: conv.id,
      platform: conv.platform,
      title: conv.title,
      conversationDate: conv.conversationDate,
      importedAt: conv.importedAt,
      tags: conv.tags,
      syncedToObsidian: false,
    };
    upsertIndexEntry(indexEntry);

    return { id: conv.id, status: 'imported' as const, title: conv.title };
  });

  const imported = results.filter((r) => r.status === 'imported').length;
  const duplicates = results.filter((r) => r.status === 'duplicate').length;

  return NextResponse.json({
    imported,
    duplicates,
    total: results.length,
    results,
  });
}

// --- GET /api/conversations — List with filters ---

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');
  const platform = searchParams.get('platform') as Platform | null;
  const tag = searchParams.get('tag');
  const projectId = searchParams.get('projectId');

  let entries: IndexEntry[];

  if (query) {
    entries = searchIndex(query);
  } else {
    entries = readIndex();
  }

  // Apply filters
  if (platform) {
    entries = entries.filter((e) => e.platform === platform);
  }
  if (tag) {
    entries = entries.filter((e) => e.tags.includes(tag));
  }
  if (projectId) {
    entries = entries.filter((e) => e.projectId === projectId);
  }

  // Sort by conversation date, newest first
  entries.sort((a, b) =>
    new Date(b.conversationDate).getTime() - new Date(a.conversationDate).getTime(),
  );

  return NextResponse.json({ conversations: entries, total: entries.length });
}
