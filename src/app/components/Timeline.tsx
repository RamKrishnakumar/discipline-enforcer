'use client';

import { BlockData } from './BlockCard';

interface TimelineProps {
  blocks: BlockData[];
  currentTimeIST: string;
}

const DOT_COLORS: Record<string, string> = {
  UPCOMING: 'bg-neutral',
  ACTIVE_UNSTARTED: 'bg-vermilion',
  IN_PROGRESS: 'bg-cobalt',
  COMPLETED: 'bg-emerald',
  MISSED: 'bg-vermilion',
  OVERRUN_VIOLATION: 'bg-vermilion',
};

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export default function Timeline({ blocks, currentTimeIST }: TimelineProps) {
  if (!blocks.length) return null;

  const startMin = timeToMinutes(blocks[0].template.startTime);
  const lastBlock = blocks[blocks.length - 1];
  const endMin = lastBlock.template.endTime < lastBlock.template.startTime
    ? timeToMinutes(lastBlock.template.endTime) + 24 * 60
    : timeToMinutes(lastBlock.template.endTime);
  const totalRange = endMin - startMin;
  const currentMin = timeToMinutes(currentTimeIST);
  const currentPercent = totalRange > 0 ? ((currentMin - startMin) / totalRange) * 100 : 0;
  const showMarker = currentPercent >= 0 && currentPercent <= 100;

  return (
    <div className="relative hidden lg:block" style={{ minHeight: `${blocks.length * 80}px` }}>
      <div className="absolute left-[39px] top-0 bottom-0 w-px bg-border" />

      {showMarker && (
        <div
          className="absolute left-0 right-0 z-10 flex items-center"
          style={{ top: `${currentPercent}%` }}
        >
          <div className="h-px flex-1 bg-vermilion" />
          <div className="ml-1 h-2 w-2 rounded-full bg-vermilion" />
        </div>
      )}

      {blocks.map((block, i) => {
        const blockStart = timeToMinutes(block.template.startTime);
        const percent = totalRange > 0 ? ((blockStart - startMin) / totalRange) * 100 : (i / blocks.length) * 100;

        return (
          <div
            key={block.id}
            className="absolute left-0 flex items-center gap-3"
            style={{ top: `${percent}%` }}
          >
            <span className="w-[30px] text-right font-mono text-[10px] text-ink-muted">
              {block.template.startTime}
            </span>
            <div className={`h-3 w-3 rounded-full border-2 border-card ${DOT_COLORS[block.state]}`} />
          </div>
        );
      })}
    </div>
  );
}
