import 'server-only';
import fs from 'fs';
import path from 'path';
import { CONVERSATIONS_DIR } from '@/lib/constants';
import { ensureDirectories } from '@/lib/storage/bootstrap';
import type { Conversation } from '@/shared/types/conversation';

/**
 * Get the file path for a conversation by ID.
 */
function conversationPath(id: string): string {
  return path.join(CONVERSATIONS_DIR, `${id}.json`);
}

/**
 * Write a conversation JSON file to ~/.echomind/conversations/{id}.json.
 * Conversations are immutable after creation — this will NOT overwrite
 * an existing file. Use conversationExists() to check first.
 */
export function writeConversation(conversation: Conversation): void {
  ensureDirectories();

  const filePath = conversationPath(conversation.id);

  if (fs.existsSync(filePath)) {
    throw new Error(`Conversation ${conversation.id} already exists. Conversations are immutable.`);
  }

  fs.writeFileSync(filePath, JSON.stringify(conversation, null, 2), 'utf-8');
}

/**
 * Read a conversation by ID from ~/.echomind/conversations/{id}.json.
 * Throws if the file does not exist.
 */
export function readConversation(id: string): Conversation {
  const filePath = conversationPath(id);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Conversation not found: ${id}`);
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as Conversation;
}

/**
 * Check if a conversation file already exists (for dedup).
 */
export function conversationExists(id: string): boolean {
  return fs.existsSync(conversationPath(id));
}

/**
 * List all conversation IDs from the conversations directory.
 * Returns an array of IDs (filenames without .json extension).
 */
export function listConversationIds(): string[] {
  ensureDirectories();

  const files = fs.readdirSync(CONVERSATIONS_DIR);
  return files
    .filter((f) => f.endsWith('.json'))
    .map((f) => path.basename(f, '.json'));
}
