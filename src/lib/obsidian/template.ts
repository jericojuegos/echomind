import 'server-only';
import { VAULT_FOLDER } from '@/lib/constants';
import type { Conversation } from '@/shared/types/conversation';

/**
 * Convert a conversation to Obsidian-friendly Markdown with YAML frontmatter.
 */
export function conversationToMarkdown(conversation: Conversation): string {
  const frontmatter = [
    '---',
    `title: "${conversation.title.replace(/"/g, '\\"')}"`,
    `platform: ${conversation.platform}`,
    `date: ${conversation.conversationDate}`,
    `imported: ${conversation.importedAt}`,
    `tags: [${conversation.tags.map((t) => `"${t}"`).join(', ')}]`,
    conversation.projectId ? `project: ${conversation.projectId}` : null,
    `id: ${conversation.id}`,
    '---',
  ].filter(Boolean).join('\n');

  const body = conversation.messages
    .map((m) => {
      const label = m.role === 'user' ? '**User**' : '**Assistant**';
      return `## ${label}\n\n${m.content}`;
    })
    .join('\n\n---\n\n');

  return `${frontmatter}\n\n# ${conversation.title}\n\n${body}\n`;
}

/**
 * Generate a safe filename for the Obsidian vault.
 */
export function generateFilename(conversation: Conversation): string {
  const safeTitle = conversation.title
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 60);

  const date = conversation.conversationDate.split('T')[0];
  return `${date}-${safeTitle}.md`;
}

/**
 * Get the subfolder path based on folder structure preference.
 */
export function getSubfolder(
  conversation: Conversation,
  folderStructure: 'by-platform' | 'by-project' | 'by-date',
): string {
  switch (folderStructure) {
    case 'by-platform':
      return `${VAULT_FOLDER}/${conversation.platform}`;
    case 'by-project':
      return `${VAULT_FOLDER}/${conversation.projectId || 'unlinked'}`;
    case 'by-date': {
      const date = conversation.conversationDate.split('T')[0];
      const [year, month] = date.split('-');
      return `${VAULT_FOLDER}/${year}/${month}`;
    }
  }
}
