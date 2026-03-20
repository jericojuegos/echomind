import 'server-only';

/**
 * Prompt: Extract action items from a conversation.
 * Returns structured action items.
 */
export const EXTRACT_ACTIONS_SYSTEM = `You are an action item extractor for an AI conversation management tool called EchoMind.
Given a conversation between a user and an AI assistant, extract concrete action items.

Rules:
- Only extract items that represent something the user needs to DO
- Each action item should be a clear, actionable sentence
- Include specific details (file names, commands, URLs, etc.)
- Do NOT include things already completed in the conversation
- If there are no action items, return an empty list
- Maximum 10 action items`;

export function buildExtractActionsPrompt(title: string, messagesPreview: string): string {
  return `Conversation title: "${title}"

Messages:
${messagesPreview}

Extract action items from this conversation.`;
}
