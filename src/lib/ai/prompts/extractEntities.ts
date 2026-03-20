import 'server-only';

/**
 * Prompt: Extract entities and relationships from a conversation.
 * Returns people, tools, concepts, and how they relate.
 */
export const EXTRACT_ENTITIES_SYSTEM = `You are an entity extractor for an AI conversation management tool called EchoMind.
Given a conversation between a user and an AI assistant, extract key entities and their relationships.

Entity types:
- "person" — named individuals mentioned (e.g., "Jerico", "the client", "team lead")
- "tool" — technologies, libraries, frameworks, services (e.g., "React", "Supabase", "Docker")
- "concept" — abstract topics or domain concepts (e.g., "authentication", "migration", "caching")

Rules:
- Entity labels should be lowercase, normalized (e.g., "react" not "React.js" or "ReactJS")
- Only extract entities that are meaningfully discussed, not just briefly mentioned
- Extract 3-15 entities per conversation
- For relationships, use one of: "uses", "discusses", "mentions", "involves", "related_to"
- Each relationship connects two entity labels
- Focus on the most important connections`;

export function buildExtractEntitiesPrompt(title: string, messagesPreview: string): string {
  return `Conversation title: "${title}"

Messages:
${messagesPreview}

Extract entities and relationships from this conversation.`;
}
