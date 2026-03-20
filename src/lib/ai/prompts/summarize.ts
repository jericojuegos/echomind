import 'server-only';

/**
 * Prompt: Summarize a conversation.
 * Returns a concise one-paragraph summary.
 */
export const SUMMARIZE_SYSTEM = `You are a conversation summarizer for an AI conversation management tool called EchoMind.
Given a conversation between a user and an AI assistant, write a concise one-paragraph summary.

Rules:
- Maximum 3-4 sentences
- Capture the main topic, what was discussed, and the outcome
- Mention specific technologies, tools, or concepts if relevant
- Write in third person ("The user discussed..." not "You discussed...")
- Be factual and concise — no filler words`;

export function buildSummarizePrompt(title: string, messagesPreview: string): string {
  return `Conversation title: "${title}"

Messages:
${messagesPreview}

Write a one-paragraph summary.`;
}
