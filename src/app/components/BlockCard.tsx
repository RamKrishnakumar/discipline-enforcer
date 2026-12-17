'use client';

import { useState, useEffect } from 'react';
import GateStatus from './GateStatus';

type BlockState = 'UPCOMING' | 'ACTIVE_UNSTARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'MISSED' | 'OVERRUN_VIOLATION';

export interface BlockData {
  id: string;
  date: string;
  state: BlockState;
  startedAt: string | null;
  completedAt: string | null;
  proofOfWork: string | null;
  confirmationAt: string | null;
  escalationCount: number;
  template: {
    title: string;
    description: string | null;
    startTime: string;
    endTime: string;
    requiresProofOfWork: boolean;
    requiresConfirmation: boolean;
    confirmationLabel: string | null;
    isHardStop: boolean;
    priority: number;
    streakTaskKey: string | null;
    gateKeepers: string[];
    rotationProjects: string[];
    frequency: string;
  };
}

interface BlockCardProps {
  block: BlockData;
  allBlocks: BlockData[];
  onStart: (id: string) => void;
  onComplete: (id: string) => void;
  onConfirm: (id: string) => void;
  onProofSubmit: (id: string) => void;
}

const STATE_STYLES: Record<BlockState, { border: string; bg: string; badge: string; badgeText: string }> = {
  UPCOMING: { border: 'border-l-neutral', bg: 'bg-card', badge: 'bg-neutral/30 text-ink-muted', badgeText: 'Upcoming' },
  ACTIVE_UNSTARTED: { border: 'border-l-vermilion', bg: 'bg-vermilion-tint', badge: 'bg-vermilion/10 text-vermilion', badgeText: 'Not Started' },
  IN_PROGRESS: { border: 'border-l-cobalt', bg: 'bg-cobalt-tint', badge: 'bg-cobalt/10 text-cobalt', badgeText: 'In Progress' },
  COMPLETED: { border: 'border-l-emerald', bg: 'bg-emerald-tint', badge: 'bg-emerald/10 text-emerald', badgeText: 'Completed' },
  MISSED: { border: 'border-l-vermilion', bg: 'bg-vermilion-tint', badge: 'bg-vermilion/10 text-vermilion', badgeText: 'Missed' },
  OVERRUN_VIOLATION: { border: 'border-l-vermilion', bg: 'bg-vermilion-tint', badge: 'bg-vermilion/10 text-vermilion', badgeText: 'Overrun' },
};

function useCountdown(endTime: string, date: string, active: boolean): string {
  const [remaining, setRemaining] = useState('');

  useEffect(() => {
    if (!active) return;

    function calc() {
      const now = new Date();
      const istNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
      const [h, m] = endTime.split(':').map(Number);
      const end = new Date(istNow);
      end.setHours(h, m, 0, 0);

      const diff = end.getTime() - istNow.getTime();
      if (diff <= 0) return '00:00';

      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    setRemaining(calc());
    const interval = setInterval(() => setRemaining(calc()), 1000);
    return () => clearInterval(interval);
  }, [endTime, date, active]);

  return remaining;
}

export default function BlockCard({ block, allBlocks, onStart, onComplete, onConfirm, onProofSubmit }: BlockCardProps) {
  const style = STATE_STYLES[block.state];
  const countdown = useCountdown(block.template.endTime, block.date, block.state === 'IN_PROGRESS');

  const gatesBlocked = block.template.gateKeepers.length > 0 &&
    block.template.gateKeepers.some((key) => {
      const gateBlock = allBlocks.find((b) => b.template.streakTaskKey === key);
      return gateBlock?.state !== 'COMPLETED';
    });

  const showPulse = block.state === 'ACTIVE_UNSTARTED' || block.state === 'MISSED';

  return (
    <div className={`border border-border border-l-4 ${style.border} ${style.bg} shadow-card`}>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="font-mono text-xs text-ink-muted">
              {block.template.startTime} — {block.template.endTime}
            </div>
            <div className="mt-1 flex items-center gap-2">
              <h3 className="font-heading text-base font-semibold text-ink">
                {block.template.title}
              </h3>
              {block.template.isHardStop && (
                <span className="text-xs font-bold text-vermilion uppercase">Hard Stop</span>
              )}
              {block.template.priority >= 10 && (
                <span className="text-xs font-bold text-cobalt uppercase">Priority</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {showPulse && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-vermilion opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-vermilion" />
              </span>
            )}
            <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium ${style.badge}`}>
              {style.badgeText}
            </span>
          </div>
        </div>

        {block.state === 'IN_PROGRESS' && countdown && (
          <div className="mt-2 font-mono text-lg font-bold text-cobalt">
            {countdown} <span className="text-xs font-normal text-ink-muted">remaining</span>
          </div>
        )}

        {block.state === 'COMPLETED' && block.state === 'COMPLETED' && (
          <div className="mt-2 flex items-center gap-1.5 text-sm text-emerald">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Done{block.completedAt ? ` at ${new Date(block.completedAt).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })}` : ''}</span>
          </div>
        )}

        {block.proofOfWork && (
          <div className="mt-2 border-t border-border pt-2 text-xs italic text-ink-muted">
            {block.proofOfWork}
          </div>
        )}

        {block.template.rotationProjects.length > 0 && block.state !== 'COMPLETED' && (
          <div className="mt-2 text-xs text-ink-muted">
            Projects: {block.template.rotationProjects.join(' · ')}
          </div>
        )}

        {gatesBlocked && (
          <GateStatus
            gateKeepers={block.template.gateKeepers}
            allBlocks={allBlocks.map((b) => ({ state: b.state, template: { streakTaskKey: b.template.streakTaskKey, title: b.template.title } }))}
          />
        )}

        {!gatesBlocked && (
          <div className="mt-3 flex gap-2">
            {block.state === 'ACTIVE_UNSTARTED' && (
              <button
                onClick={() => onStart(block.id)}
                className="bg-cobalt px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Start Block
              </button>
            )}

            {block.state === 'IN_PROGRESS' && block.template.requiresConfirmation && (
              <button
                onClick={() => onConfirm(block.id)}
                className="bg-emerald px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90"
              >
                {block.template.confirmationLabel || 'Confirm'}
              </button>
            )}

            {block.state === 'IN_PROGRESS' && block.template.requiresProofOfWork && (
              <button
                onClick={() => onProofSubmit(block.id)}
                className="bg-emerald px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Submit Proof of Work
              </button>
            )}

            {block.state === 'IN_PROGRESS' && !block.template.requiresConfirmation && !block.template.requiresProofOfWork && (
              <button
                onClick={() => onComplete(block.id)}
                className="bg-emerald px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Complete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
