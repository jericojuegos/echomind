import 'server-only';
import type { Conversation } from '@/shared/types/conversation';

/**
 * Write a conversation JSON file to ~/.echomind/conversations/{id}.json
 */
export function writeConversation(_conversation: Conversation): void {
  throw new Error('Not implemented — Phase 0 stub');
}

/**
 * Read a conversation by ID from ~/.echomind/conversations/{id}.json
 */
export function readConversation(_id: string): Conversation {
  throw new Error('Not implemented — Phase 0 stub');
}

/**
 * Check if a conversation file already exists (for dedup)
 */
export function conversationExists(_id: string): boolean {
  throw new Error('Not implemented — Phase 0 stub');
}

/**
 * List all conversation IDs from the conversations directory
 */
export function listConversationIds(): string[] {
  throw new Error('Not implemented — Phase 0 stub');
}
