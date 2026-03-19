'use client';

import { useState, useCallback } from 'react';
import { X, Plus } from 'lucide-react';

interface TagEditorProps {
  conversationId: string;
  initialTags: string[];
  onUpdate?: (tags: string[]) => void;
}

export function TagEditor({ conversationId, initialTags, onUpdate }: TagEditorProps) {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [inputValue, setInputValue] = useState('');
  const [saving, setSaving] = useState(false);

  const saveTags = useCallback(async (newTags: string[]) => {
    setSaving(true);
    await fetch(`/api/conversations/${conversationId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tags: newTags }),
    });
    setSaving(false);
    onUpdate?.(newTags);
  }, [conversationId, onUpdate]);

  const addTag = useCallback(() => {
    const tag = inputValue.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      const newTags = [...tags, tag];
      setTags(newTags);
      setInputValue('');
      saveTags(newTags);
    }
  }, [inputValue, tags, saveTags]);

  const removeTag = useCallback((tagToRemove: string) => {
    const newTags = tags.filter((t) => t !== tagToRemove);
    setTags(newTags);
    saveTags(newTags);
  }, [tags, saveTags]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  }, [addTag]);

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {tags.map((tag) => (
          <span key={tag} className="tag tag-accent" style={{ cursor: 'pointer' }}>
            {tag}
            <X
              style={{ width: 12, height: 12 }}
              onClick={() => removeTag(tag)}
            />
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          className="input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add tag..."
          style={{ flex: 1, padding: '6px 10px', fontSize: 13 }}
          disabled={saving}
        />
        <button className="btn btn-ghost btn-sm" onClick={addTag} disabled={saving}>
          <Plus style={{ width: 14, height: 14 }} />
        </button>
      </div>
    </div>
  );
}
