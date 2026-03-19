import 'server-only';
import { NextResponse } from 'next/server';
import { loadConfig } from '@/lib/config/loadConfig';

// --- GET /api/projects — List from config ---

export async function GET() {
  const config = loadConfig();
  return NextResponse.json({ projects: config.projects });
}
