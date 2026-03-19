import 'server-only';
import crypto from 'crypto';
import { HASH_ALGORITHM } from '@/lib/constants';
import type { Message } from '@/shared/types/conversation';

/**
 * Generate a SHA-256 content hash from conversation messages.
 * Hash only message content (role + content), not metadata.
 * This hash is used as the conversation ID and filename.
 */
export function contentHash(messages: Message[]): string {
  const content = messages
    .map((m) => `${m.role}:${m.content}`)
    .join('\n');

  return crypto
    .createHash(HASH_ALGORITHM)
    .update(content, 'utf-8')
    .digest('hex');
}
