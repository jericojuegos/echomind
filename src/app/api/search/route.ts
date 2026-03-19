import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { searchIndex, readIndex } from '@/lib/storage/index';

// --- GET /api/search — Full-text search ---

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');

  if (!query || query.trim().length === 0) {
    return NextResponse.json(
      { error: 'Search query is required (use ?q=...)' },
      { status: 400 },
    );
  }

  const results = searchIndex(query.trim());

  // Also sort by date, newest first
  results.sort((a, b) =>
    new Date(b.conversationDate).getTime() - new Date(a.conversationDate).getTime(),
  );

  return NextResponse.json({ results, total: results.length, query: query.trim() });
}
