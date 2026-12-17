import { todayIST, nowIST } from '@/lib/timezone';
import { BlockEvaluator } from './block-evaluator';
import { NotificationDispatcher } from './notification/dispatcher';
import { BlockRepository } from '@/repositories/block-repository';
import { StreakRepository } from '@/repositories/streak-repository';
import { evaluateDailyStreak, evaluateCadenceStreak, incrementStreak } from '@/domain/streak-engine';

export async function processCronTick(): Promise<{
  date: string;
  transitions: number;
  alerts: number;
}> {
  const date = todayIST();
  const now = nowIST();

  const { transitions, alerts } = await BlockEvaluator.evaluateAllBlocks(date, now);

  const dispatcher = new NotificationDispatcher();
  for (const alert of alerts) {
    await dispatcher.dispatchAll(alert.eventKey, alert.payload);
  }

  const blocks = await BlockRepository.getOrCreateDailyInstances(date);
  for (const block of blocks) {
    if (block.state !== 'COMPLETED') continue;
    if (!block.template.streakTaskKey) continue;

    const taskKey = block.template.streakTaskKey;
    const existing = await StreakRepository.getStreak(taskKey);
    const current = existing?.currentStreak ?? 0;
    const longest = existing?.longestStreak ?? 0;
    const lastCompleted = existing?.lastCompletedDate ?? null;

    if (lastCompleted === date) continue;

    let newStreak: number;
    if (block.template.frequency === 'EVERY_N_DAYS') {
      const result = evaluateCadenceStreak(
        lastCompleted,
        date,
        block.template.frequencyDays ?? 4,
        current
      );
      newStreak = result.broken ? 1 : incrementStreak(current);
    } else {
      const result = evaluateDailyStreak(lastCompleted, date, current);
      newStreak = result.broken ? 1 : incrementStreak(current);
    }

    await StreakRepository.updateStreak(taskKey, {
      currentStreak: newStreak,
      longestStreak: Math.max(longest, newStreak),
      lastCompletedDate: date,
      lastCheckedDate: date,
    });
  }

  return { date, transitions: transitions.length, alerts: alerts.length };
}
