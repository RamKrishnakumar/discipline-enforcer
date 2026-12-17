import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const settings = await prisma.appSettings.findUnique({ where: { id: 'singleton' } });
  if (!settings) {
    return NextResponse.json({ error: 'Settings not found' }, { status: 404 });
  }

  return NextResponse.json({
    ntfyTopic: settings.ntfyTopic,
    ntfyServer: settings.ntfyServer,
    whatsappPhone: settings.whatsappPhone ? '****' + settings.whatsappPhone.slice(-4) : null,
    hasWhatsappKey: !!settings.whatsappApiKey,
  });
}

export async function PATCH(request: NextRequest) {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const allowedFields = ['ntfyTopic', 'ntfyServer', 'whatsappApiKey', 'whatsappPhone'];
  const data: Record<string, string> = {};

  for (const field of allowedFields) {
    if (field in body) {
      data[field] = body[field];
    }
  }

  const updated = await prisma.appSettings.update({
    where: { id: 'singleton' },
    data,
  });

  return NextResponse.json({ success: true, ntfyTopic: updated.ntfyTopic });
}
