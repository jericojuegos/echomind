import 'server-only';
import { google } from '@ai-sdk/google';
import { generateText, generateObject } from 'ai';
import { z } from 'zod';

/**
 * AI Client Factory for EchoMind.
 *
 * Currently uses Google Gemini (free tier).
 * The AI_PROVIDER env var is checked for future multi-provider support.
 * To switch providers: install the provider package, add a case here.
 */

function getModel() {
  const provider = process.env.AI_PROVIDER || 'google';

  switch (provider) {
    case 'google':
      return google('gemini-2.0-flash');
    default:
      throw new Error(`Unsupported AI provider: ${provider}. Supported: google`);
  }
}

/**
 * Generate a text completion from the AI model.
 */
export async function aiGenerateText(prompt: string, system?: string) {
  const model = getModel();
  const result = await generateText({
    model,
    system,
    prompt,
  });
  return result.text;
}

/**
 * Generate a structured object from the AI model.
 * Uses Zod schema for type-safe output.
 */
export async function aiGenerateObject<T>(
  prompt: string,
  schema: z.ZodSchema<T>,
  system?: string,
) {
  const model = getModel();
  const result = await generateObject({
    model,
    system,
    prompt,
    schema,
  });
  return result.object;
}
