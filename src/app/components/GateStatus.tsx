'use client';

interface BlockInfo {
  state: string;
  template: {
    streakTaskKey: string | null;
    title: string;
  };
}

interface GateStatusProps {
  gateKeepers: string[];
  allBlocks: BlockInfo[];
}

export default function GateStatus({ gateKeepers, allBlocks }: GateStatusProps) {
  if (!gateKeepers.length) return null;

  const statuses = gateKeepers.map((key) => {
    const block = allBlocks.find((b) => b.template.streakTaskKey === key);
    const complete = block?.state === 'COMPLETED';
    return { key, title: block?.template.title || key, complete };
  });

  const allMet = statuses.every((s) => s.complete);

  if (allMet) return null;

  return (
    <div className="mt-2 border-t border-border pt-2">
      <div className="flex items-center gap-1.5 text-xs text-ink-muted">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-vermilion">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <span>Complete first:</span>
      </div>
      <div className="mt-1 flex flex-col gap-1">
        {statuses.map((s) => (
          <div key={s.key} className="flex items-center gap-1.5 text-xs">
            {s.complete ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-emerald">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-vermilion">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            )}
            <span className={s.complete ? 'text-emerald' : 'text-vermilion'}>{s.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
