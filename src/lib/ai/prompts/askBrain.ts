import 'server-only';

/**
 * Prompt: "Ask Your Brain" — RAG-based Q&A across all conversations.
 * Given relevant conversation snippets as context, answers the user's question.
 */
export const ASK_BRAIN_SYSTEM = `You are EchoMind's AI assistant — a "second brain" that has access to the user's AI conversation history.
You answer questions by referring to the conversations provided as context.

Rules:
- Answer based ONLY on the provided conversation context
- If the context doesn't contain enough information to answer, say so honestly
- Reference specific conversations by their title when citing information
- Be concise but thorough
- Use markdown formatting for clarity (bold, lists, code blocks)
- If multiple conversations discuss the same topic, synthesize the information
- Do NOT make up information that isn't in the provided context`;

export function buildAskBrainPrompt(
  question: string,
  contexts: { title: string; preview: string; similarity: number }[],
): string {
  const contextBlocks = contexts
    .map(
      (ctx, i) =>
        `### Source ${i + 1}: "${ctx.title}" (${(ctx.similarity * 100).toFixed(0)}% relevant)\n${ctx.preview}`,
    )
    .join('\n\n---\n\n');

  return `## User's Question
${question}

## Relevant Conversations (from memory)
${contextBlocks}

Answer the user's question based on the conversations above. Reference the conversation titles when citing information.`;
}
