import 'server-only';
import { contentHash } from '@/lib/dedup/hash';
import type { Conversation, Message } from '@/shared/types/conversation';

/**
 * ChatGPT JSON export format (from Settings → Data Controls → Export data).
 *
 * The export is a JSON array. Each element represents a conversation.
 * Each conversation has: title, create_time, update_time, mapping.
 * `mapping` is an object where each key is a message node ID.
 * Each node has: message (with author.role, content.parts[], create_time).
 * The tree structure needs to be flattened in order.
 */

interface ChatGPTMessageContent {
  content_type: string;
  parts: (string | Record<string, unknown>)[];
}

interface ChatGPTMessage {
  id: string;
  author: { role: string };
  content: ChatGPTMessageContent;
  create_time: number | null;
}

interface ChatGPTMappingNode {
  id: string;
  parent: string | null;
  children: string[];
  message: ChatGPTMessage | null;
}

interface ChatGPTConversation {
  title: string;
  create_time: number;
  update_time: number;
  mapping: Record<string, ChatGPTMappingNode>;
}

/**
 * Flatten the mapping tree into an ordered list of messages.
 * Walks from root → children in order.
 */
function flattenMapping(mapping: Record<string, ChatGPTMappingNode>): ChatGPTMessage[] {
  const messages: ChatGPTMessage[] = [];

  // Find root node (parent === null)
  const rootId = Object.keys(mapping).find(
    (key) => mapping[key].parent === null,
  );

  if (!rootId) return messages;

  const visited = new Set<string>();
  const queue: string[] = [rootId];

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);

    const node = mapping[nodeId];
    if (!node) continue;

    if (node.message && node.message.author) {
      messages.push(node.message);
    }

    // Add children in order
    for (const childId of node.children) {
      queue.push(childId);
    }
  }

  return messages;
}

/**
 * Parse a single ChatGPT conversation object.
 */
function parseOne(raw: ChatGPTConversation): Conversation {
  const flatMessages = flattenMapping(raw.mapping);

  const messages: Message[] = flatMessages
    .filter((m) => m.author.role === 'user' || m.author.role === 'assistant')
    .filter((m) => m.content && m.content.parts && m.content.parts.length > 0)
    .map((m) => ({
      role: m.author.role as 'user' | 'assistant',
      content: m.content.parts
        .filter((p): p is string => typeof p === 'string')
        .join('\n'),
      timestamp: m.create_time
        ? new Date(m.create_time * 1000).toISOString()
        : undefined,
    }))
    .filter((m) => m.content.trim().length > 0);

  const id = contentHash(messages);

  return {
    id,
    platform: 'chatgpt',
    title: raw.title || 'Untitled ChatGPT Conversation',
    importedAt: new Date().toISOString(),
    conversationDate: new Date(raw.create_time * 1000).toISOString(),
    messages,
    tags: [],
    syncedToObsidian: false,
  };
}

/**
 * Parse ChatGPT JSON export content.
 * Accepts the raw JSON string from the ChatGPT data export.
 *
 * Returns an array of parsed Conversations.
 */
export function parseChatGPTExport(content: string): Conversation[] {
  const parsed = JSON.parse(content);

  if (Array.isArray(parsed)) {
    return parsed.map((conv: ChatGPTConversation) => parseOne(conv));
  }

  return [parseOne(parsed as ChatGPTConversation)];
}
