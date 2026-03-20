'use client';

import { useState, useCallback } from 'react';
import type { Platform } from '@/shared/types/conversation';
import { Tag, FileText, CheckSquare, Fingerprint, Network, Loader2, ChevronDown, ChevronUp } from 'lucide-react';

interface ConversationCardProps {
  id: string;
  platform: Platform;
  title: string;
  conversationDate: string;
  tags: string[];
  projectId?: string;
  syncedToObsidian: boolean;
  similarity?: number;
  onClick?: () => void;
}

interface Insights {
  summary: string | null;
  actions: { id: string; action_text: string; completed: boolean }[];
  hasEmbedding: boolean;
}

export function ConversationCard({
  id,
  platform,
  title,
  conversationDate,
  tags: initialTags,
  syncedToObsidian,
  similarity,
  onClick,
}: ConversationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [tags, setTags] = useState(initialTags);

  const date = new Date(conversationDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const fetchInsights = useCallback(async () => {
    setLoadingInsights(true);
    try {
      const res = await fetch(`/api/ai/insights?id=${id}`);
      if (res.ok) {
        const data = await res.json();
        setInsights(data);
      }
    } finally {
      setLoadingInsights(false);
    }
  }, [id]);

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.();
    const newExpanded = !expanded;
    setExpanded(newExpanded);
    if (newExpanded && !insights) {
      fetchInsights();
    }
  };

  const handleAiAction = async (e: React.MouseEvent, action: string, endpoint: string) => {
    e.stopPropagation();
    setActiveAction(action);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId: id }),
      });
      if (res.ok) {
        if (action === 'tag') {
          const data = await res.json();
          if (data.tags) setTags(data.tags);
        } else {
          await fetchInsights();
        }
      }
    } finally {
      setActiveAction(null);
    }
  };

  return (
    <div className={`card animate-fade-in ${expanded ? 'ring-1 ring-zinc-800' : 'card-clickable'}`} onClick={expanded ? undefined : toggleExpand}>
      <div className="flex-between" style={{ marginBottom: 10 }}>
        <span className={`platform-badge platform-${platform}`}>
          {platform}
        </span>
        <div className="flex items-center gap-2 text-xs text-muted">
          {similarity !== undefined && (
            <span className="text-indigo-400 font-medium bg-indigo-900/20 px-1.5 py-0.5 rounded">
              {(similarity * 100).toFixed(1)}% match
            </span>
          )}
          <span>{date}</span>
        </div>
      </div>
      
      <div className="flex-between w-full">
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, lineHeight: 1.4, flex: 1 }}>
          {title}
        </h3>
        {expanded && (
          <button onClick={toggleExpand} className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
            <ChevronUp size={16} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        {tags.map((tag) => (
          <span key={tag} className="tag tag-default">{tag}</span>
        ))}
        {syncedToObsidian && (
          <span className="tag tag-accent">Synced</span>
        )}
      </div>

      {/* Expanded AI Insights Section */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-zinc-800/50 flex flex-col gap-4 animate-fade-in">
          
          {/* AI Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            <button 
              className="btn btn-secondary text-xs flex items-center gap-1.5"
              disabled={!!activeAction}
              onClick={(e) => handleAiAction(e, 'tag', '/api/ai/tag')}
            >
              {activeAction === 'tag' ? <Loader2 size={14} className="animate-spin" /> : <Tag size={14} />} Auto-Tag
            </button>
            <button 
              className="btn btn-secondary text-xs flex items-center gap-1.5"
              disabled={!!activeAction}
              onClick={(e) => handleAiAction(e, 'summarize', '/api/ai/summarize')}
            >
              {activeAction === 'summarize' ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />} Summarize
            </button>
            <button 
              className="btn btn-secondary text-xs flex items-center gap-1.5"
              disabled={!!activeAction}
              onClick={(e) => handleAiAction(e, 'actions', '/api/ai/actions')}
            >
              {activeAction === 'actions' ? <Loader2 size={14} className="animate-spin" /> : <CheckSquare size={14} />} Extract Actions
            </button>
            <button 
              className={`btn text-xs flex items-center gap-1.5 ${insights?.hasEmbedding ? 'bg-indigo-900/30 text-indigo-300 border border-indigo-500/30' : 'btn-secondary'}`}
              disabled={!!activeAction}
              onClick={(e) => handleAiAction(e, 'embed', '/api/ai/embed')}
            >
              {activeAction === 'embed' ? <Loader2 size={14} className="animate-spin" /> : <Fingerprint size={14} />}
              {insights?.hasEmbedding ? 'Embedded' : 'Embed (Search)'}
            </button>
            <button 
              className="btn btn-secondary text-xs flex items-center gap-1.5"
              disabled={!!activeAction}
              onClick={(e) => handleAiAction(e, 'entities', '/api/ai/extract-entities')}
            >
              {activeAction === 'entities' ? <Loader2 size={14} className="animate-spin" /> : <Network size={14} />} Extract Entities
            </button>
          </div>

          {/* Insights Display */}
          {loadingInsights && !insights ? (
            <div className="text-zinc-500 text-xs flex items-center gap-2">
              <Loader2 size={12} className="animate-spin" /> Loading insights...
            </div>
          ) : insights ? (
            <div className="flex flex-col gap-4">
              {insights.summary && (
                <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-800/50">
                  <h4 className="text-xs font-semibold text-zinc-400 mb-1 flex items-center gap-1">
                    <FileText size={12} /> AI Summary
                  </h4>
                  <p className="text-sm text-zinc-300 leading-relaxed">{insights.summary}</p>
                </div>
              )}

              {insights.actions.length > 0 && (
                <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-800/50">
                  <h4 className="text-xs font-semibold text-zinc-400 mb-2 flex items-center gap-1">
                    <CheckSquare size={12} /> Action Items
                  </h4>
                  <ul className="flex flex-col gap-2">
                    {insights.actions.map(action => (
                      <li key={action.id} className="flex items-start gap-2 text-sm text-zinc-300">
                        <input type="checkbox" className="mt-1 rounded bg-zinc-800 border-zinc-700 text-indigo-500 focus:ring-indigo-500/20" defaultChecked={action.completed} />
                        <span className="leading-snug">{action.action_text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
