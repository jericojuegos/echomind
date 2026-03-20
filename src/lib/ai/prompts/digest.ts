import 'server-only';

/**
 * Prompt: Weekly Digest — summarize recent conversation activity.
 * Generates a structured digest of the user's AI conversations over a given period.
 * Triggered manually via a UI button (no cron — local-only tool).
 */
export const DIGEST_SYSTEM = `You are EchoMind's digest generator — a summarizer that reviews a batch of recent AI conversations and produces a structured weekly (or daily) digest.

Rules:
- Organize the digest into clear sections: Highlights, Topics Covered, Projects Touched, Patterns & Trends
- Each section should use markdown formatting (headers, bold, lists)
- Highlights: 3-5 bullet points summarizing the most important conversations or decisions
- Topics Covered: group conversations by recurring themes or technologies
- Projects Touched: list which projects had activity, with a one-line summary per project
- Patterns & Trends: note any recurring topics, unresolved questions, or emerging themes
- Be concise — the entire digest should be readable in under 2 minutes
- Write in second person ("You discussed..." not "The user discussed...")
- If there are very few conversations, keep the digest proportionally short
- Do NOT invent information that isn't reflected in the provided conversation summaries`;

export interface DigestConversation {
  title: string;
  platform: string;
  conversationDate: string;
  tags: string[];
  projectId?: string;
  summary?: string;
  messageCount: number;
}

export function buildDigestPrompt(
  conversations: DigestConversation[],
  periodLabel: string,
): string {
  const conversationBlocks = conversations
    .map(
      (c, i) =>
        `### ${i + 1}. "${c.title}"
- **Platform:** ${c.platform}
- **Date:** ${c.conversationDate}
- **Tags:** ${c.tags.length > 0 ? c.tags.map((t) => `#${t}`).join(', ') : 'none'}
- **Project:** ${c.projectId ?? 'unlinked'}
- **Messages:** ${c.messageCount}
${c.summary ? `- **Summary:** ${c.summary}` : '- **Summary:** (not yet summarized)'}`,
    )
    .join('\n\n');

  return `## Digest Period
${periodLabel}

## Total Conversations
${conversations.length}

## Conversations
${conversationBlocks}

Generate a structured digest for the period above. Follow the section format: Highlights, Topics Covered, Projects Touched, Patterns & Trends.`;
}
