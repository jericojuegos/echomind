import 'server-only';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { CONFIG_FILE } from '@/lib/constants';
import type { EchoMindConfig } from '@/shared/types/config';

const ConfigSchema = z.object({
  vaultPath: z.string(),
  conversationsPath: z.string(),
  projects: z.array(z.object({
    id: z.string(),
    name: z.string(),
    path: z.string(),
  })),
  platforms: z.array(z.enum(['claude', 'chatgpt', 'gemini'])),
  obsidianSync: z.object({
    enabled: z.boolean(),
    folderStructure: z.enum(['by-platform', 'by-project', 'by-date']),
    autoSync: z.boolean(),
  }),
});

export function loadConfig(): EchoMindConfig {
  const configPath = path.resolve(process.cwd(), CONFIG_FILE);

  if (!fs.existsSync(configPath)) {
    throw new Error(
      `Config file not found at ${configPath}. Copy echomind.config.example.json to echomind.config.json and fill in your paths.`,
    );
  }

  const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  const parsed = ConfigSchema.safeParse(raw);

  if (!parsed.success) {
    throw new Error(`Invalid config: ${parsed.error.message}`);
  }

  return parsed.data;
}
