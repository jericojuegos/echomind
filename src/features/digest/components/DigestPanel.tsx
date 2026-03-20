'use client';

import { useState } from 'react';
import { Calendar, RefreshCw, FileText, ChevronDown, ChevronUp } from 'lucide-react';

export function DigestPanel() {
  const [period, setPeriod] = useState<'daily' | 'weekly'>('weekly');
  const [digest, setDigest] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate digest');
      }

      setDigest(data.digest || data.message || 'No digest available.');
      if (data.digest && !isExpanded) {
        setIsExpanded(true);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden mb-6">
      {/* Header / Controls */}
      <div className="flex items-center justify-between p-4 bg-gray-900/50 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
            <Calendar className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-medium text-gray-100">AI Digest</h2>
          
          <select 
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'daily' | 'weekly')}
            disabled={isLoading}
            className="ml-2 bg-gray-800 border border-gray-700 text-gray-200 text-sm rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="ml-2 flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            {isLoading ? 'Generating...' : 'Generate Digest'}
          </button>
        </div>

        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 hover:bg-gray-800 rounded text-gray-400"
        >
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {/* Content Area */}
      {isExpanded && (
        <div className="p-5 text-gray-300">
          {error && (
            <div className="p-3 mb-4 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg">
              {error}
            </div>
          )}

          {!digest && !isLoading && !error && (
            <div className="text-center py-8 text-gray-500 text-sm">
              Click &quot;Generate Digest&quot; to review your recent AI conversations.
            </div>
          )}

          {isLoading && !digest && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
              <p className="text-sm text-gray-500">Reading conversations and generating digest...</p>
            </div>
          )}

          {digest && (
            <div className="prose prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap">
              {digest}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
