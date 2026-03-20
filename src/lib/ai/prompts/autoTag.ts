import 'server-only';

/**
 * Prompt: Auto-tag a conversation.
 * Returns an array of 3-8 descriptive tags.
 */
export const AUTO_TAG_SYSTEM = `You are a conversation tagger for an AI conversation management tool called EchoMind.
Given a conversation between a user and an AI assistant, generate 3-8 descriptive tags.

Rules:
- Tags should be lowercase, single words or hyphenated phrases
- Focus on the main topics, technologies, and themes discussed
- Include the programming language if code is discussed
- Include the domain (e.g., "web-dev", "data-science", "devops")
- Do NOT include generic tags like "ai", "conversation", "chat"
- Be specific and useful for search/filtering`;

export function buildAutoTagPrompt(title: string, messagesPreview: string): string {
  return `Conversation title: "${title}"

Messages (preview):
${messagesPreview}

Generate tags for this conversation.`;
}
