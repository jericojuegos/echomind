'use client';

import { useState, useCallback } from 'react';
import { RefreshCw, CheckCircle, FolderSync } from 'lucide-react';

interface SyncResult {
  synced: number;
  skipped: number;
  errors: number;
  total: number;
}

export function SyncPanel() {
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<SyncResult | null>(null);

  const handleSync = useCallback(async () => {
    setSyncing(true);
    setResult(null);

    const res = await fetch('/api/sync/obsidian', { method: 'POST' });
    const data = await res.json();
    setResult(data);
    setSyncing(false);
  }, []);

  return (
    <div className="card">
      <div className="flex-between" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FolderSync style={{ width: 20, height: 20, color: 'var(--accent)' }} />
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Obsidian Sync</h3>
            <p className="text-xs text-muted">Sync conversations to your Obsidian vault</p>
          </div>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSync}
          disabled={syncing}
        >
          <RefreshCw style={{ width: 14, height: 14, animation: syncing ? 'spin 1s linear infinite' : 'none' }} />
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      {result && (
        <div className="sync-status sync-status-success animate-fade-in">
          <CheckCircle style={{ width: 16, height: 16 }} />
          <span>
            <strong>{result.synced}</strong> synced,{' '}
            <strong>{result.skipped}</strong> skipped,{' '}
            <strong>{result.errors}</strong> errors
          </span>
        </div>
      )}

      {!result && (
        <div className="sync-status sync-status-idle">
          <span>No sync performed yet this session</span>
        </div>
      )}
    </div>
  );
}
