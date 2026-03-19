'use client';

import { useState, useEffect, useCallback } from 'react';

interface Project {
  id: string;
  name: string;
  path: string;
}

interface ProjectSelectorProps {
  conversationId: string;
  currentProjectId?: string;
  onUpdate?: (projectId: string | null) => void;
}

export function ProjectSelector({ conversationId, currentProjectId, onUpdate }: ProjectSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<string>(currentProjectId || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/projects')
      .then((res) => res.json())
      .then((data) => setProjects(data.projects || []));
  }, []);

  const handleChange = useCallback(async (value: string) => {
    setSelected(value);
    setSaving(true);
    await fetch(`/api/conversations/${conversationId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: value || null }),
    });
    setSaving(false);
    onUpdate?.(value || null);
  }, [conversationId, onUpdate]);

  return (
    <div>
      <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>
        Project
      </label>
      <select
        className="input"
        value={selected}
        onChange={(e) => handleChange(e.target.value)}
        disabled={saving}
        style={{ padding: '6px 10px', fontSize: 13 }}
      >
        <option value="">Unlinked</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
    </div>
  );
}
