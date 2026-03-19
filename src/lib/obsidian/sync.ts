import 'server-only';
import fs from 'fs';
import path from 'path';
import { loadConfig } from '@/lib/config/loadConfig';
import { readConversation } from '@/lib/storage/conversations';
import { readIndex, upsertIndexEntry } from '@/lib/storage/index';
import { appendSyncLog } from '@/lib/storage/syncLog';
import { conversationToMarkdown, generateFilename, getSubfolder } from './template';

interface SyncResult {
  id: string;
  title: string;
  status: 'synced' | 'skipped' | 'error';
  obsidianPath?: string;
  error?: string;
}

/**
 * Sync all unsynced conversations to the Obsidian vault.
 * Non-destructive: skips files that already exist.
 */
export function syncToObsidian(): SyncResult[] {
  const config = loadConfig();

  if (!config.obsidianSync.enabled) {
    return [];
  }

  const vaultPath = config.vaultPath;
  const entries = readIndex().filter((e) => !e.syncedToObsidian);
  const results: SyncResult[] = [];

  for (const entry of entries) {
    try {
      const conversation = readConversation(entry.id);
      const subfolder = getSubfolder(conversation, config.obsidianSync.folderStructure);
      const filename = generateFilename(conversation);
      const fullDir = path.join(vaultPath, subfolder);
      const fullPath = path.join(fullDir, filename);

      // Non-destructive: skip if file already exists
      if (fs.existsSync(fullPath)) {
        results.push({ id: entry.id, title: entry.title, status: 'skipped', obsidianPath: fullPath });
        continue;
      }

      // Create directory structure
      fs.mkdirSync(fullDir, { recursive: true });

      // Write markdown file
      const markdown = conversationToMarkdown(conversation);
      fs.writeFileSync(fullPath, markdown, 'utf-8');

      // Update index entry
      upsertIndexEntry({ ...entry, syncedToObsidian: true });

      // Log the sync event
      appendSyncLog({
        conversationId: entry.id,
        syncedAt: new Date().toISOString(),
        obsidianPath: fullPath,
      });

      results.push({ id: entry.id, title: entry.title, status: 'synced', obsidianPath: fullPath });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      results.push({ id: entry.id, title: entry.title, status: 'error', error: message });
    }
  }

  return results;
}
