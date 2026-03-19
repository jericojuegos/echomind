import type { Platform } from './conversation';

export interface EchoMindConfig {
  vaultPath: string;
  conversationsPath: string;
  projects: Array<{ id: string; name: string; path: string }>;
  platforms: Platform[];
  obsidianSync: {
    enabled: boolean;
    folderStructure: 'by-platform' | 'by-project' | 'by-date';
    autoSync: boolean;
  };
}
