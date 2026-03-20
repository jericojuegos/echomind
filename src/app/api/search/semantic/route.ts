import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateEmbedding } from '@/lib/ai/embeddings';

// --- GET /api/search/semantic — Vector similarity search ---

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');
  const limit = parseInt(searchParams.get('limit') || '10', 10);

  if (!query || query.trim().length === 0) {
    return NextResponse.json(
      { error: 'Search query is required (use ?q=...)' },
      { status: 400 },
    );
  }

  // Generate embedding for the search query
  const queryEmbedding = await generateEmbedding(query.trim());

  // Search Supabase for similar embeddings using cosine distance
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('match_conversations', {
    query_embedding: JSON.stringify(queryEmbedding),
    match_threshold: 0.5,
    match_count: limit,
  });

  if (error) {
    return NextResponse.json(
      { error: 'Semantic search failed', details: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    results: data || [],
    total: data?.length || 0,
    query: query.trim(),
  });
}
