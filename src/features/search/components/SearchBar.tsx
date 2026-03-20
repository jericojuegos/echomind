'use client';

import { useState, useCallback } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string, semantic: boolean) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [semantic, setSemantic] = useState(false);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim(), semantic);
    }
  }, [query, semantic, onSearch]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim()) {
        onSearch(query.trim(), semantic);
      }
    }
  }, [query, semantic, onSearch]);

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={handleSubmit} className="search-bar">
        <Search />
        <input
          className="input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search conversations by title or tag..."
        />
      </form>
      <div className="flex items-center gap-2 pl-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="rounded bg-zinc-800 border-zinc-700 text-indigo-500 focus:ring-indigo-500/20"
            checked={semantic}
            onChange={(e) => setSemantic(e.target.checked)}
          />
          <span className="text-sm font-medium text-zinc-300">Semantic Search (AI Vector Search)</span>
        </label>
      </div>
    </div>
  );
}
