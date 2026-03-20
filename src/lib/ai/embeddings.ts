import 'server-only';
import { google } from '@ai-sdk/google';
import { embedMany, embed } from 'ai';

/**
 * Generate an embedding for a single text.
 * Uses Google's text-embedding-004 model (768 dimensions).
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const result = await embed({
    model: google.textEmbeddingModel('text-embedding-004'),
    value: text,
  });
  return result.embedding;
}

/**
 * Generate embeddings for multiple texts.
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const result = await embedMany({
    model: google.textEmbeddingModel('text-embedding-004'),
    values: texts,
  });
  return result.embeddings;
}

/**
 * Prepare conversation text for embedding.
 * Combines title + message content into a single string, truncated to stay within model limits.
 */
export function prepareForEmbedding(title: string, messages: { role: string; content: string }[]): string {
  const parts = [`Title: ${title}`];

  for (const msg of messages) {
    parts.push(`${msg.role}: ${msg.content}`);
  }

  // Truncate to ~8000 chars to stay within token limits
  return parts.join('\n\n').slice(0, 8000);
}
