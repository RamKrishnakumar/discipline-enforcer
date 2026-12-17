'use client';

import StreakCounter from './StreakCounter';

interface StreakData {
  taskKey: string;
  currentStreak: number;
  longestStreak: number;
}

interface StreakPanelProps {
  streaks: StreakData[];
  completedToday: number;
  totalTracked: number;
}

const STREAK_LABELS: Record<string, { label: string; frequency: string }> = {
  'duolingo-german': { label: 'Duolingo German', frequency: 'DAILY' },
  'trading-study': { label: 'Trading Study', frequency: 'DAILY' },
  'market-exit': { label: '11:30 Market Exit', frequency: 'DAILY' },
  'cpp-neetcode': { label: 'C++ NeetCode', frequency: 'DAILY' },
  'income-mvp': { label: 'Income MVP', frequency: 'DAILY' },
  'evening-rotation': { label: 'Evening Rotation', frequency: 'EVERY_N_DAYS' },
};

export default function StreakPanel({ streaks, completedToday, totalTracked }: StreakPanelProps) {
  return (
    <div className="bg-sidebar p-4">
      <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-ink-muted">
        Streaks
      </h2>

      <div className="mt-3 flex flex-col gap-2">
        {streaks.map((streak) => {
          const info = STREAK_LABELS[streak.taskKey] || { label: streak.taskKey, frequency: 'DAILY' };
          return (
            <StreakCounter
              key={streak.taskKey}
              taskKey={streak.taskKey}
              label={info.label}
              currentStreak={streak.currentStreak}
              longestStreak={streak.longestStreak}
              frequency={info.frequency}
            />
          );
        })}
      </div>

      <div className="mt-4 border-t border-border pt-3">
        <div className="text-xs text-ink-muted">Today</div>
        <div className="mt-1 font-mono text-lg font-bold text-ink">
          {completedToday}<span className="text-sm font-normal text-ink-muted">/{totalTracked} tasks</span>
        </div>
      </div>
    </div>
  );
}
