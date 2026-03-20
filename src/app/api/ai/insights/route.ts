import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Conversation id is required' }, { status: 400 });
  }

  const supabase = await createClient();

  // Fetch summary
  const { data: summaryData } = await supabase
    .from('conversation_summaries')
    .select('summary')
    .eq('conversation_id', id)
    .single();

  // Fetch actions
  const { data: actionsData } = await supabase
    .from('conversation_actions')
    .select('id, action_text, completed')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true });

  // Fetch embeddings status
  const { data: embedData } = await supabase
    .from('conversation_embeddings')
    .select('id')
    .eq('conversation_id', id)
    .single();

  return NextResponse.json({
    summary: summaryData?.summary || null,
    actions: actionsData || [],
    hasEmbedding: !!embedData,
  });
}
