'use client';

import { useState, useCallback } from 'react';
import { SearchBar } from '@/features/search/components/SearchBar';
import { SearchResults } from '@/features/search/components/SearchResults';
import type { IndexEntry } from '@/shared/types/conversation';

export default function SearchPage() {
  const [results, setResults] = useState<IndexEntry[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(async (q: string, semantic: boolean) => {
    setQuery(q);
    setLoading(true);

    const endpoint = semantic ? '/api/search/semantic' : '/api/search';
    const res = await fetch(`${endpoint}?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setResults(data.results || []);
    setLoading(false);
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>🔍 Search</h1>
        <p>Find conversations by title or tag</p>
      </div>
      <SearchBar onSearch={handleSearch} />
      <div className="mt-lg">
        <SearchResults results={results} query={query} loading={loading} />
      </div>
    </>
  );
}
