'use client';

import { useState, useEffect, useCallback } from 'react';
import { Inbox as InboxIcon } from 'lucide-react';
import { ConversationCard } from './ConversationCard';
import type { IndexEntry, Platform } from '@/shared/types/conversation';

interface ConversationListProps {
  onSelect?: (id: string) => void;
}

const platformFilters: { label: string; value: Platform | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Claude', value: 'claude' },
  { label: 'ChatGPT', value: 'chatgpt' },
];

export function ConversationList({ onSelect }: ConversationListProps) {
  const [entries, setEntries] = useState<IndexEntry[]>([]);
  const [filter, setFilter] = useState<Platform | 'all'>('all');
  const [loading, setLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('platform', filter);

    const res = await fetch(`/api/conversations?${params.toString()}`);
    const data = await res.json();
    setEntries(data.conversations || []);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return (
    <div>
      <div className="filters-bar">
        {platformFilters.map((pf) => (
          <button
            key={pf.value}
            className={`filter-btn ${filter === pf.value ? 'active' : ''}`}
            onClick={() => setFilter(pf.value)}
          >
            {pf.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">
          <p>Loading conversations...</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <InboxIcon />
          <h3>No conversations yet</h3>
          <p>Import your first conversation export above</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {entries.map((entry) => (
            <ConversationCard
              key={entry.id}
              id={entry.id}
              platform={entry.platform}
              title={entry.title}
              conversationDate={entry.conversationDate}
              tags={entry.tags}
              syncedToObsidian={entry.syncedToObsidian}
              onClick={() => onSelect?.(entry.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
