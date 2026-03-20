'use client';

import { Search as SearchIcon } from 'lucide-react';
import { ConversationCard } from '@/features/conversations/components/ConversationCard';
import type { IndexEntry } from '@/shared/types/conversation';

export type SearchResultItem = IndexEntry & { similarity?: number; content_preview?: string };

interface SearchResultsProps {
  results: SearchResultItem[];
  query: string;
  loading: boolean;
  onSelect?: (id: string) => void;
}

export function SearchResults({ results, query, loading, onSelect }: SearchResultsProps) {
  if (loading) {
    return (
      <div className="empty-state">
        <p>Searching...</p>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="empty-state">
        <SearchIcon />
        <h3>Search your conversations</h3>
        <p>Search by title or tag across all imported conversations</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="empty-state">
        <SearchIcon />
        <h3>No results found</h3>
        <p>Try a different search term</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-secondary" style={{ marginBottom: 16 }}>
        {results.length} result{results.length !== 1 ? 's' : ''} for &quot;{query}&quot;
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {results.map((entry) => (
          <ConversationCard
            key={entry.id}
            id={entry.id}
            platform={entry.platform}
            title={entry.title}
            conversationDate={entry.conversationDate}
            tags={entry.tags}
            syncedToObsidian={entry.syncedToObsidian}
            similarity={entry.similarity}
            onClick={() => onSelect?.(entry.id)}
          />
        ))}
      </div>
    </div>
  );
}
