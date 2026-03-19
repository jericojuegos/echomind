'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

interface ImportResult {
  imported: number;
  duplicates: number;
  total: number;
}

export function ImportDropzone() {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = useCallback(async (file: File) => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const content = await file.text();
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Import failed');
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleImport(file);
  }, [handleImport]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImport(file);
  }, [handleImport]);

  return (
    <div className="animate-fade-in">
      <div
        className={`dropzone ${isDragging ? 'active' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="dropzone-icon">
          {isLoading ? (
            <div className="animate-pulse-glow" style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--accent-muted)' }} />
          ) : (
            <Upload style={{ width: 48, height: 48 }} />
          )}
        </div>
        <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
          {isLoading ? 'Importing...' : 'Drop your export file here'}
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Supports Claude (JSON) and ChatGPT (JSON) exports
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </div>

      {result && (
        <div className="sync-status sync-status-success mt-md animate-fade-in">
          <CheckCircle style={{ width: 16, height: 16 }} />
          <span>
            <strong>{result.imported}</strong> imported,{' '}
            <strong>{result.duplicates}</strong> duplicates skipped
            {' '}— {result.total} total
          </span>
        </div>
      )}

      {error && (
        <div className="sync-status mt-md animate-fade-in" style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--danger)', border: '1px solid rgba(248,113,113,0.2)' }}>
          <AlertCircle style={{ width: 16, height: 16 }} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
