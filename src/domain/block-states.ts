import { parse, addMinutes, isAfter, isBefore, isEqual } from 'date-fns';
import type { BlockState, TimeBlock } from './types';

export type StateTransition = {
  from: BlockState;
  to: BlockState;
  reason: string;
};

const GRACE_PERIOD_MINUTES = 5;

function parseBlockTime(date: string, time: string): Date {
  return parse(`${date} ${time}`, 'yyyy-MM-dd HH:mm', new Date());
}

export function evaluateBlockState(
  block: TimeBlock,
  nowIST: Date
): StateTransition | null {
  const start = parseBlockTime(block.date, block.startTime);
  const end = parseBlockTime(block.date, block.endTime);
  const endWithGrace = addMinutes(end, GRACE_PERIOD_MINUTES);

  if (block.state === 'COMPLETED' || block.state === 'MISSED' || block.state === 'OVERRUN_VIOLATION') {
    return null;
  }

  if (block.state === 'UPCOMING') {
    if (isAfter(nowIST, start) || isEqual(nowIST, start)) {
      return { from: 'UPCOMING', to: 'ACTIVE_UNSTARTED', reason: 'Block start time reached' };
    }
    return null;
  }

  if (block.state === 'ACTIVE_UNSTARTED') {
    if (block.isHardStop) {
      const hardLimit = addMinutes(end, block.hardStopMinutes ?? 0);
      if (isAfter(nowIST, hardLimit)) {
        return { from: 'ACTIVE_UNSTARTED', to: 'OVERRUN_VIOLATION', reason: 'Hard stop exceeded without start' };
      }
    }

    if (isAfter(nowIST, endWithGrace)) {
      return { from: 'ACTIVE_UNSTARTED', to: 'MISSED', reason: 'Block end time passed without starting' };
    }
    return null;
  }

  if (block.state === 'IN_PROGRESS') {
    if (block.isHardStop) {
      const hardLimit = addMinutes(end, block.hardStopMinutes ?? 0);
      if (isAfter(nowIST, hardLimit)) {
        return { from: 'IN_PROGRESS', to: 'OVERRUN_VIOLATION', reason: 'Hard stop time exceeded' };
      }
    }
    return null;
  }

  return null;
}

const VALID_TRANSITIONS: Record<BlockState, BlockState[]> = {
  UPCOMING: [],
  ACTIVE_UNSTARTED: ['IN_PROGRESS'],
  IN_PROGRESS: ['COMPLETED'],
  COMPLETED: [],
  MISSED: [],
  OVERRUN_VIOLATION: ['COMPLETED'],
};

export function canTransitionTo(current: BlockState, target: BlockState): boolean {
  return VALID_TRANSITIONS[current]?.includes(target) ?? false;
}

export function getValidManualTransitions(state: BlockState, block: TimeBlock): BlockState[] {
  const transitions = [...(VALID_TRANSITIONS[state] ?? [])];
  if (state === 'OVERRUN_VIOLATION' && block.requiresConfirmation) {
    if (!transitions.includes('COMPLETED')) {
      transitions.push('COMPLETED');
    }
  }
  return transitions;
}
