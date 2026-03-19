import 'server-only';
import type { Conversation, Platform } from '@/shared/types/conversation';
import { parseClaudeExport } from './claude';
import { parseChatGPTExport } from './chatgpt';

type Parser = (content: string) => Conversation[];

const parserRegistry: Record<Platform, Parser> = {
  claude: parseClaudeExport,
  chatgpt: parseChatGPTExport,
  gemini: () => {
    throw new Error('Gemini parser not implemented — blocked until export format is documented (ADR-007)');
  },
};

/**
 * Detect the platform from raw JSON content.
 *
 * Claude exports have `chat_messages` with `sender` field.
 * ChatGPT exports have `mapping` with nested message nodes.
 *
 * Returns the detected platform or throws if unknown.
 */
export function detectPlatform(content: string): Platform {
  const parsed = JSON.parse(content);

  // Both platforms export as JSON arrays
  const sample = Array.isArray(parsed) ? parsed[0] : parsed;

  if (!sample || typeof sample !== 'object') {
    throw new Error('Cannot detect platform: empty or invalid export');
  }

  // Claude: has chat_messages array
  if ('chat_messages' in sample) {
    return 'claude';
  }

  // ChatGPT: has mapping object
  if ('mapping' in sample) {
    return 'chatgpt';
  }

  throw new Error(
    'Cannot detect platform: unrecognized export format. Expected Claude (chat_messages) or ChatGPT (mapping).',
  );
}

/**
 * Parse a conversation export file using the appropriate platform parser.
 * If platform is not specified, auto-detects from content.
 */
export function parseExport(content: string, platform?: Platform): Conversation[] {
  const detectedPlatform = platform ?? detectPlatform(content);
  const parser = parserRegistry[detectedPlatform];
  return parser(content);
}
