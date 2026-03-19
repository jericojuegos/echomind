import 'server-only';
import { NextResponse } from 'next/server';
import { syncToObsidian } from '@/lib/obsidian/sync';

// --- POST /api/sync/obsidian — Sync unsynced conversations to vault ---

export async function POST() {
  const results = syncToObsidian();

  const synced = results.filter((r) => r.status === 'synced').length;
  const skipped = results.filter((r) => r.status === 'skipped').length;
  const errors = results.filter((r) => r.status === 'error').length;

  return NextResponse.json({
    synced,
    skipped,
    errors,
    total: results.length,
    results,
  });
}
