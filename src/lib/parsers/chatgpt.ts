import 'server-only';
import type { Conversation } from '@/shared/types/conversation';

/**
 * Parse a ChatGPT JSON export file into a Conversation.
 * ChatGPT exports conversations as JSON.
 */
export function parseChatGPTExport(_content: string): Conversation {
  throw new Error('Not implemented — Phase 0 stub');
}
