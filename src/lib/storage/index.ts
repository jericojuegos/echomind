import 'server-only';
import type { IndexEntry } from '@/shared/types/conversation';

/**
 * Read the full index from ~/.echomind/index.json
 */
export function readIndex(): IndexEntry[] {
  throw new Error('Not implemented — Phase 0 stub');
}

/**
 * Add or update an entry in the index
 */
export function upsertIndexEntry(_entry: IndexEntry): void {
  throw new Error('Not implemented — Phase 0 stub');
}

/**
 * Search index entries by query string
 */
export function searchIndex(_query: string): IndexEntry[] {
  throw new Error('Not implemented — Phase 0 stub');
}
