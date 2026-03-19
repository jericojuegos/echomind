import 'server-only';

export interface SyncLogEntry {
  conversationId: string;
  syncedAt: string;
  obsidianPath: string;
}

/**
 * Append a sync event to ~/.echomind/sync.log.json
 */
export function appendSyncLog(_entry: SyncLogEntry): void {
  throw new Error('Not implemented — Phase 0 stub');
}

/**
 * Read the full sync log
 */
export function readSyncLog(): SyncLogEntry[] {
  throw new Error('Not implemented — Phase 0 stub');
}
