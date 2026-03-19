import 'server-only';
import fs from 'fs';
import { ECHOMIND_DIR, CONVERSATIONS_DIR, INDEX_FILE, SYNC_LOG_FILE } from '@/lib/constants';

/**
 * Ensure ~/.echomind/ and its subdirectories exist.
 * Creates them if missing. Safe to call repeatedly — idempotent.
 * Call this on app startup or before any storage operation.
 */
export function ensureDirectories(): void {
  // Create ~/.echomind/ and ~/.echomind/conversations/
  fs.mkdirSync(CONVERSATIONS_DIR, { recursive: true });

  // Create index.json if it doesn't exist
  if (!fs.existsSync(INDEX_FILE)) {
    fs.writeFileSync(INDEX_FILE, JSON.stringify([], null, 2), 'utf-8');
  }

  // Create sync.log.json if it doesn't exist
  if (!fs.existsSync(SYNC_LOG_FILE)) {
    fs.writeFileSync(SYNC_LOG_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}
