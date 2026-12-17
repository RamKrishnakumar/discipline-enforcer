import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/auth';
import { BlockRepository } from '@/repositories/block-repository';
import { StreakRepository } from '@/repositories/streak-repository';
import { evaluateDailyStreak, incrementStreak } from '@/domain/streak-engine';
import { todayIST } from '@/lib/timezone';
import { BlockState } from '@prisma/client';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const block = await BlockRepository.getBlockWithTemplate(id);

  if (!block) {
    return NextResponse.json({ error: 'Block not found' }, { status: 404 });
  }

  if (!block.template.requiresConfirmation) {
    return NextResponse.json({ error: 'Block does not require confirmation' }, { status: 400 });
  }

  const now = new Date();
  const updated = await BlockRepository.updateBlockState(id, 'COMPLETED' as BlockState, {
    completedAt: now,
    confirmationAt: now,
  });

  if (block.template.streakTaskKey) {
    const streak = await StreakRepository.getStreak(block.template.streakTaskKey);
    const today = todayIST();

    if (streak) {
      const evaluation = evaluateDailyStreak(streak.lastCompletedDate, today, streak.currentStreak);
      const newStreak = evaluation.broken ? 1 : incrementStreak(streak.currentStreak);
      await StreakRepository.updateStreak(block.template.streakTaskKey, {
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, streak.longestStreak),
        lastCompletedDate: today,
        lastCheckedDate: today,
      });
    }
  }

  return NextResponse.json(updated);
}
