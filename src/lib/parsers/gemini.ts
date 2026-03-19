import 'server-only';
import type { Conversation } from '@/shared/types/conversation';

/**
 * Parse a Gemini export file into a Conversation.
 * ⚠️ BLOCKED — format unknown. See ADR-007 in knowledge/decisions.md.
 * Do not implement until a real Gemini export has been inspected.
 */
export function parseGeminiExport(_content: string): Conversation {
  throw new Error('Not implemented — blocked until Gemini export format is documented (ADR-007)');
}
