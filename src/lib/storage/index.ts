import 'server-only';
import fs from 'fs';
import { INDEX_FILE } from '@/lib/constants';
import { ensureDirectories } from '@/lib/storage/bootstrap';
import type { IndexEntry } from '@/shared/types/conversation';

/**
 * Read the full index from ~/.echomind/index.json.
 * Returns an empty array if the file is empty or missing.
 */
export function readIndex(): IndexEntry[] {
  ensureDirectories();

  const raw = fs.readFileSync(INDEX_FILE, 'utf-8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed as IndexEntry[];
}

/**
 * Add or update an entry in the index.
 * If an entry with the same ID exists, it is replaced (metadata is mutable).
 */
export function upsertIndexEntry(entry: IndexEntry): void {
  const entries = readIndex();
  const existingIdx = entries.findIndex((e) => e.id === entry.id);

  if (existingIdx >= 0) {
    entries[existingIdx] = entry;
  } else {
    entries.push(entry);
  }

  fs.writeFileSync(INDEX_FILE, JSON.stringify(entries, null, 2), 'utf-8');
}

/**
 * Search index entries by query string.
 * Matches against title and tags (case-insensitive).
 */
export function searchIndex(query: string): IndexEntry[] {
  const entries = readIndex();
  const lowerQuery = query.toLowerCase();

  return entries.filter((entry) => {
    const titleMatch = entry.title.toLowerCase().includes(lowerQuery);
    const tagMatch = entry.tags.some((t) => t.toLowerCase().includes(lowerQuery));
    return titleMatch || tagMatch;
  });
}

/**
 * Get a single index entry by ID.
 */
export function getIndexEntry(id: string): IndexEntry | undefined {
  const entries = readIndex();
  return entries.find((e) => e.id === id);
}
