import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const conversationId = searchParams.get('conversation_id');

  const supabase = await createClient();

  // Fetch nodes
  let nodesQuery = supabase.from('graph_nodes').select('id, label, type, conversation_id, metadata');
  if (conversationId) {
    nodesQuery = nodesQuery.eq('conversation_id', conversationId);
  }
  const { data: nodes, error: nodesError } = await nodesQuery;

  if (nodesError) {
    return NextResponse.json({ error: 'Failed to fetch nodes', details: nodesError.message }, { status: 500 });
  }

  // Fetch edges (only those connecting fetched nodes)
  const nodeIds = (nodes || []).map((n) => n.id);

  let edges: { id: string; source_id: string; target_id: string; relationship: string; weight: number }[] = [];

  if (nodeIds.length > 0) {
    let edgesQuery = supabase
      .from('graph_edges')
      .select('id, source_id, target_id, relationship, weight');

    if (conversationId) {
      edgesQuery = edgesQuery.eq('conversation_id', conversationId);
    }

    const { data: edgesData, error: edgesError } = await edgesQuery;

    if (edgesError) {
      return NextResponse.json({ error: 'Failed to fetch edges', details: edgesError.message }, { status: 500 });
    }

    // Filter edges to only include those connecting our nodes
    const nodeIdSet = new Set(nodeIds);
    edges = (edgesData || []).filter(
      (e) => nodeIdSet.has(e.source_id) && nodeIdSet.has(e.target_id),
    );
  }

  return NextResponse.json({
    nodes: nodes || [],
    edges,
    totalNodes: nodes?.length || 0,
    totalEdges: edges.length,
  });
}
