export type Platform = 'claude' | 'chatgpt' | 'gemini';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface Conversation {
  id: string;
  platform: Platform;
  title: string;
  importedAt: string;
  conversationDate: string;
  messages: Message[];
  tags: string[];
  projectId?: string;
  summary?: string;
  syncedToObsidian: boolean;
  obsidianPath?: string;
}

export interface IndexEntry {
  id: string;
  platform: Platform;
  title: string;
  conversationDate: string;
  importedAt: string;
  tags: string[];
  projectId?: string;
  syncedToObsidian: boolean;
}
