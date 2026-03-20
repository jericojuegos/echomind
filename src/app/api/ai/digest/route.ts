import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { aiGenerateText } from '@/lib/ai/client';
import { readIndex } from '@/lib/storage/index';
import { readConversation, conversationExists } from '@/lib/storage/conversations';
import {
  DIGEST_SYSTEM,
  buildDigestPrompt,
  type DigestConversation,
} from '@/lib/ai/prompts/digest';

const InputSchema = z.object({
  period: z.enum(['daily', 'weekly', 'custom']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}).refine(
  (data) => {
    if (data.period === 'custom') {
      return !!data.startDate && !!data.endDate;
    }
    return true;
  },
  { message: 'startDate and endDate are required for custom period' },
);

/**
 * Compute the ISO date range for the given period.
 */
function getDateRange(
  period: 'daily' | 'weekly' | 'custom',
  startDate?: string,
  endDate?: string,
): { start: string; end: string; label: string } {
  const now = new Date();

  if (period === 'custom' && startDate && endDate) {
    return {
      start: startDate,
      end: endDate,
      label: `Custom: ${startDate} to ${endDate}`,
    };
  }

  if (period === 'daily') {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    return {
      start: yesterday.toISOString().split('T')[0],
      end: now.toISOString().split('T')[0],
      label: `Daily Digest — ${yesterday.toISOString().split('T')[0]}`,
    };
  }

  // weekly (default)
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  return {
    start: weekAgo.toISOString().split('T')[0],
    end: now.toISOString().split('T')[0],
    label: `Weekly Digest — ${weekAgo.toISOString().split('T')[0]} to ${now.toISOString().split('T')[0]}`,
  };
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = InputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.issues },
      { status: 400 },
    );
  }

  const { period, startDate, endDate } = parsed.data;
  const range = getDateRange(period, startDate, endDate);

  // 1. Filter index entries by date range
  const allEntries = readIndex();
  const filtered = allEntries.filter((entry) => {
    const date = entry.conversationDate.split('T')[0];
    return date >= range.start && date <= range.end;
  });

  if (filtered.length === 0) {
    return NextResponse.json({
      digest: null,
      period: range.label,
      conversationCount: 0,
      message: 'No conversations found in this period.',
    });
  }

  // 2. Enrich with conversation data for the prompt
  const digestConversations: DigestConversation[] = [];

  for (const entry of filtered) {
    if (conversationExists(entry.id)) {
      const conversation = readConversation(entry.id);
      digestConversations.push({
        title: conversation.title,
        platform: conversation.platform,
        conversationDate: entry.conversationDate,
        tags: entry.tags,
        projectId: entry.projectId,
        summary: conversation.summary,
        messageCount: conversation.messages.length,
      });
    }
  }

  if (digestConversations.length === 0) {
    return NextResponse.json({
      digest: null,
      period: range.label,
      conversationCount: 0,
      message: 'Matching index entries found but conversation files are unavailable.',
    });
  }

  // 3. Generate digest via AI
  const digest = await aiGenerateText(
    buildDigestPrompt(digestConversations, range.label),
    DIGEST_SYSTEM,
  );

  return NextResponse.json({
    digest,
    period: range.label,
    conversationCount: digestConversations.length,
  });
}
