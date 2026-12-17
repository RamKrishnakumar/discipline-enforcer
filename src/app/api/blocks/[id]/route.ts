import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/auth';
import { BlockRepository } from '@/repositories/block-repository';
import { StreakRepository } from '@/repositories/streak-repository';
import { canTransitionTo } from '@/domain/block-states';
import { evaluateDailyStreak, evaluateCadenceStreak, incrementStreak } from '@/domain/streak-engine';
import { todayIST } from '@/lib/timezone';
import { BlockState } from '@/domain/types';
import { BlockState as PrismaBlockState } from '@prisma/client';

async function requireAuth(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
  return !!session.isAuthenticated;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { state, proofOfWork } = body as { state?: BlockState; proofOfWork?: string };

  if (!state) {
    return NextResponse.json({ error: 'State required' }, { status: 400 });
  }

  const block = await BlockRepository.getBlockWithTemplate(id);
  if (!block) {
    return NextResponse.json({ error: 'Block not found' }, { status: 404 });
  }

  if (!canTransitionTo(block.state as BlockState, state)) {
    return NextResponse.json(
      { error: `Cannot transition from ${block.state} to ${state}` },
      { status: 400 }
    );
  }

  if (state === 'COMPLETED' && block.template.requiresProofOfWork && !proofOfWork) {
    return NextResponse.json(
      { error: 'Proof of work required for completion' },
      { status: 400 }
    );
  }

  const now = new Date();
  const extra: Record<string, unknown> = {};

  if (state === 'IN_PROGRESS') {
    extra.startedAt = now;
  }
  if (state === 'COMPLETED') {
    extra.completedAt = now;
    if (proofOfWork) extra.proofOfWork = proofOfWork;
  }

  const updated = await BlockRepository.updateBlockState(id, state as PrismaBlockState, extra);

  if (state === 'COMPLETED' && block.template.streakTaskKey) {
    const streak = await StreakRepository.getStreak(block.template.streakTaskKey);
    const today = todayIST();

    if (streak) {
      const isDaily = block.template.frequency === 'DAILY';
      const evaluation = isDaily
        ? evaluateDailyStreak(streak.lastCompletedDate, today, streak.currentStreak)
        : evaluateCadenceStreak(
            streak.lastCompletedDate,
            today,
            block.template.frequencyDays || 4,
            streak.currentStreak
          );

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
