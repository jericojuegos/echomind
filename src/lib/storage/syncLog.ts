import 'server-only';
import fs from 'fs';
import { SYNC_LOG_FILE } from '@/lib/constants';
import { ensureDirectories } from '@/lib/storage/bootstrap';

export interface SyncLogEntry {
  conversationId: string;
  syncedAt: string;
  obsidianPath: string;
}

/**
 * Append a sync event to ~/.echomind/sync.log.json.
 * This is an append-only log — entries are never removed.
 */
export function appendSyncLog(entry: SyncLogEntry): void {
  const entries = readSyncLog();
  entries.push(entry);
  fs.writeFileSync(SYNC_LOG_FILE, JSON.stringify(entries, null, 2), 'utf-8');
}

/**
 * Read the full sync log.
 */
export function readSyncLog(): SyncLogEntry[] {
  ensureDirectories();

  const raw = fs.readFileSync(SYNC_LOG_FILE, 'utf-8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed as SyncLogEntry[];
}

/**
 * Check if a conversation has been synced to Obsidian.
 */
export function isConversationSynced(conversationId: string): boolean {
  const entries = readSyncLog();
  return entries.some((e) => e.conversationId === conversationId);
}
