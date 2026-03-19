import 'server-only';
import type { Conversation, Platform } from '@/shared/types/conversation';
import { parseClaudeExport } from './claude';
import { parseChatGPTExport } from './chatgpt';
import { parseGeminiExport } from './gemini';

type Parser = (content: string) => Conversation;

const parserRegistry: Record<Platform, Parser> = {
  claude: parseClaudeExport,
  chatgpt: parseChatGPTExport,
  gemini: parseGeminiExport,
};

/**
 * Detect the platform from file content and return the appropriate parser.
 * Phase 0 stub — always throws.
 */
export function detectPlatform(_content: string, _filename: string): Platform {
  throw new Error('Not implemented — Phase 0 stub');
}

/**
 * Parse a conversation export file using the appropriate platform parser.
 */
export function parseExport(content: string, platform: Platform): Conversation {
  const parser = parserRegistry[platform];
  return parser(content);
}
