import 'server-only';
import type { Conversation } from '@/shared/types/conversation';

/**
 * Parse a Claude Markdown export file into a Conversation.
 * Claude exports conversations as Markdown files.
 */
export function parseClaudeExport(_content: string): Conversation {
  throw new Error('Not implemented — Phase 0 stub');
}
