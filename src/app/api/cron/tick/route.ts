import { NextRequest, NextResponse } from 'next/server';
import { processCronTick } from '@/services/cron-tick';

function checkSecret(secret: string | null): boolean {
  return !!process.env.CRON_SECRET && secret === process.env.CRON_SECRET;
}

async function handleTick(): Promise<NextResponse> {
  try {
    const result = await processCronTick();
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Cron tick failed:', message);
    return NextResponse.json({ ok: false, error: message.slice(0, 200) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '') ?? null;
  if (!checkSecret(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return handleTick();
}

export async function GET(request: NextRequest) {
  const secret = new URL(request.url).searchParams.get('secret');
  if (!checkSecret(secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return handleTick();
}
