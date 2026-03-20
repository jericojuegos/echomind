'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Send, Brain, Loader2, ExternalLink } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; conversationId: string; similarity: number }[];
}

export function AskBrain() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: data.answer, sources: data.sources },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, [input, loading]);

  return (
    <div className="flex flex-col h-full" style={{ minHeight: 500 }}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-4 pb-4">
        {messages.length === 0 ? (
          <div className="empty-state mt-12">
            <Brain size={48} className="text-indigo-400/50" />
            <h3>Ask Your Second Brain</h3>
            <p>Ask anything about your past AI conversations. EchoMind will search your memory and answer with context.</p>
            <div className="flex flex-col gap-2 mt-4 text-sm text-zinc-500">
              <p>💡 Try asking:</p>
              <ul className="flex flex-col gap-1 text-zinc-400" style={{ listStyle: 'none', padding: 0 }}>
                <li>&quot;What did we discuss about authentication?&quot;</li>
                <li>&quot;How did I set up the database migration?&quot;</li>
                <li>&quot;What tools have I used for deployment?&quot;</li>
              </ul>
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-indigo-600/20 text-indigo-100 border border-indigo-500/20'
                    : 'bg-zinc-800/50 text-zinc-200 border border-zinc-700/30'
                }`}
              >
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>

                {/* Source citations */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-zinc-700/30">
                    <p className="text-xs text-zinc-500 mb-1.5">Sources:</p>
                    <div className="flex flex-col gap-1">
                      {msg.sources.map((source, j) => (
                        <div key={j} className="flex items-center gap-1.5 text-xs text-zinc-400">
                          <ExternalLink size={10} />
                          <span>{source.title}</span>
                          <span className="text-indigo-400/60">
                            ({(source.similarity * 100).toFixed(0)}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-zinc-800/50 text-zinc-400 rounded-xl px-4 py-3 border border-zinc-700/30 flex items-center gap-2 text-sm">
              <Loader2 size={14} className="animate-spin" /> Searching your memory...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2 pt-4 border-t border-zinc-800/50">
        <input
          className="input flex-1"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your second brain..."
          disabled={loading}
        />
        <button
          type="submit"
          className="btn btn-primary flex items-center gap-1.5"
          disabled={loading || !input.trim()}
        >
          <Send size={14} /> Ask
        </button>
      </form>
    </div>
  );
}
