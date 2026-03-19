import path from 'path';
import os from 'os';

export const CONFIG_FILE = 'echomind.config.json';
export const ECHOMIND_DIR = path.join(os.homedir(), '.echomind');
export const CONVERSATIONS_DIR = path.join(ECHOMIND_DIR, 'conversations');
export const INDEX_FILE = path.join(ECHOMIND_DIR, 'index.json');
export const SYNC_LOG_FILE = path.join(ECHOMIND_DIR, 'sync.log.json');

export const SUPPORTED_PLATFORMS = ['claude', 'chatgpt', 'gemini'] as const;
export const HASH_ALGORITHM = 'sha256';
export const TITLE_MAX_LENGTH = 80;

// Obsidian folder structure options
export const VAULT_FOLDER = 'AI-Conversations';
