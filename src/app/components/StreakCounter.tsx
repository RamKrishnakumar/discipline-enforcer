'use client';

interface StreakCounterProps {
  taskKey: string;
  label: string;
  currentStreak: number;
  longestStreak: number;
  frequency: string;
}

export default function StreakCounter({ label, currentStreak, longestStreak, frequency }: StreakCounterProps) {
  const suffix = currentStreak === 1 ? 'day' : 'days';
  const cadenceNote = frequency === 'EVERY_N_DAYS' ? ' (cadence)' : '';

  return (
    <div className="border border-border bg-card p-3 shadow-card">
      <div className="text-xs font-medium text-ink-muted uppercase tracking-wide">
        {label}{cadenceNote}
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="font-mono text-2xl font-bold text-ink">{currentStreak}</span>
        <span className="text-sm text-ink-muted">{suffix}</span>
        {currentStreak >= 7 && <span className="ml-1">🔥</span>}
      </div>
      <div className="mt-0.5 text-xs text-ink-muted">best: {longestStreak}</div>
    </div>
  );
}
