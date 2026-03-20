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

  // Hydrate Supabase results with local index metadata
  const { readIndex } = await import('@/lib/storage/index');
  const index = readIndex();
  
  const hydratedResults = (data || []).map((match: { conversation_id: string; similarity: number; content_preview: string }) => {
    const entry = index.find((e) => e.id === match.conversation_id);
    return {
      ...(entry || {
        id: match.conversation_id,
        platform: 'unknown',
        title: 'Unknown Conversation',
        conversationDate: new Date().toISOString(),
        tags: [],
        syncedToObsidian: false,
      }),
      similarity: match.similarity, // Pass similarity to client
      content_preview: match.content_preview,
    };
  });

  return NextResponse.json({
    results: hydratedResults,
    total: hydratedResults.length,
    query: query.trim(),
  });
}
