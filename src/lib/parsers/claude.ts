import 'server-only';
import { contentHash } from '@/lib/dedup/hash';
import type { Conversation, Message } from '@/shared/types/conversation';

/**
 * Claude JSON export format (from Settings → Privacy → Export data).
 *
 * The export is a JSON array. Each element represents a conversation.
 * Each conversation has: uuid, name, created_at, updated_at, chat_messages[].
 * Each chat_message has: sender ("human"|"assistant"), content[{type,text}], created_at.
 */

interface ClaudeContent {
  type: string;
  text: string;
}

interface ClaudeChatMessage {
  sender: 'human' | 'assistant';
  content: ClaudeContent[];
  created_at: string;
}

interface ClaudeConversation {
  uuid: string;
  name: string;
  created_at: string;
  updated_at: string;
  chat_messages: ClaudeChatMessage[];
}

/**
 * Parse a single Claude conversation object into our Conversation format.
 */
function parseOne(raw: ClaudeConversation): Conversation {
  const messages: Message[] = raw.chat_messages
    .filter((m) => m.sender === 'human' || m.sender === 'assistant')
    .map((m) => ({
      role: m.sender === 'human' ? 'user' as const : 'assistant' as const,
      content: m.content
        .filter((c) => c.type === 'text')
        .map((c) => c.text)
        .join('\n'),
      timestamp: m.created_at,
    }));

  const id = contentHash(messages);

  return {
    id,
    platform: 'claude',
    title: raw.name || 'Untitled Claude Conversation',
    importedAt: new Date().toISOString(),
    conversationDate: raw.created_at,
    messages,
    tags: [],
    syncedToObsidian: false,
  };
}

/**
 * Parse Claude JSON export content.
 * Accepts the raw JSON string from the Claude data export.
 *
 * The export can be:
 * - A JSON array of conversations (full export)
 * - A single conversation object
 *
 * Returns an array of parsed Conversations.
 */
export function parseClaudeExport(content: string): Conversation[] {
  const parsed = JSON.parse(content);

  if (Array.isArray(parsed)) {
    return parsed.map((conv: ClaudeConversation) => parseOne(conv));
  }

  // Single conversation object
  return [parseOne(parsed as ClaudeConversation)];
}
