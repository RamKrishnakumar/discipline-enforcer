import { BlockRepository } from '@/repositories/block-repository';
import { evaluateBlockState } from '@/domain/block-states';
import { parseISTTime, formatISTTime } from '@/lib/timezone';
import type { NotificationPayload, TimeBlock } from '@/domain/types';
import type { DailyBlockInstance, ScheduleTemplate, BlockState } from '@prisma/client';

type BlockWithTemplate = DailyBlockInstance & { template: ScheduleTemplate };

function toTimeBlock(block: BlockWithTemplate): TimeBlock {
  return {
    id: block.id,
    templateId: block.templateId,
    title: block.template.title,
    description: block.template.description ?? undefined,
    startTime: block.template.startTime,
    endTime: block.template.endTime,
    date: block.date,
    state: block.state as TimeBlock['state'],
    startedAt: block.startedAt ?? undefined,
    completedAt: block.completedAt ?? undefined,
    proofOfWork: block.proofOfWork ?? undefined,
    confirmationAt: block.confirmationAt ?? undefined,
    escalationCount: block.escalationCount,
    requiresProofOfWork: block.template.requiresProofOfWork,
    requiresConfirmation: block.template.requiresConfirmation,
    confirmationLabel: block.template.confirmationLabel ?? undefined,
    isHardStop: block.template.isHardStop,
    hardStopMinutes: block.template.hardStopMinutes ?? undefined,
    priority: block.template.priority,
    streakTaskKey: block.template.streakTaskKey ?? undefined,
    gateKeepers: block.template.gateKeepers,
    rotationProjects: block.template.rotationProjects,
    frequency: block.template.frequency,
    frequencyDays: block.template.frequencyDays ?? undefined,
  };
}

interface EvaluationResult {
  transitions: Array<{ blockId: string; from: string; to: string; reason: string }>;
  alerts: Array<{ eventKey: string; payload: NotificationPayload }>;
}

export class BlockEvaluator {
  static async evaluateAllBlocks(date: string, now: Date): Promise<EvaluationResult> {
    const blocks = await BlockRepository.getOrCreateDailyInstances(date);
    const transitions: EvaluationResult['transitions'] = [];
    const alerts: EvaluationResult['alerts'] = [];

    for (const block of blocks) {
      const timeBlock = toTimeBlock(block);
      const transition = evaluateBlockState(timeBlock, now);

      if (transition) {
        await BlockRepository.updateBlockState(block.id, transition.to as BlockState);
        transitions.push({
          blockId: block.id,
          from: transition.from,
          to: transition.to,
          reason: transition.reason,
        });
      }

      BlockEvaluator.generateAlerts(block, now, date, alerts);
    }

    return { transitions, alerts };
  }

  private static generateAlerts(
    block: BlockWithTemplate,
    now: Date,
    date: string,
    alerts: EvaluationResult['alerts']
  ): void {
    const currentTime = formatISTTime(now);
    const endTime = block.template.endTime;
    const endPlus5 = formatISTTime(
      new Date(parseISTTime(date, endTime).getTime() + 5 * 60 * 1000)
    );

    if (block.template.isHardStop && block.state !== 'COMPLETED') {
      if (currentTime >= endTime && currentTime < endPlus5) {
        alerts.push({
          eventKey: `hardstop-${block.id}-${date}-at`,
          payload: {
            title: `HARD STOP: ${block.template.title}`,
            message: `It is ${endTime} IST. Close broker NOW.`,
            priority: 'urgent',
            tags: ['warning', 'skull'],
          },
        });
      }
      if (currentTime >= endPlus5) {
        alerts.push({
          eventKey: `hardstop-${block.id}-${date}-late`,
          payload: {
            title: `OVERDUE: ${block.template.title}`,
            message: `Past ${endPlus5} IST. Confirm broker closed immediately.`,
            priority: 'urgent',
            tags: ['warning', 'skull', 'rotating_light'],
          },
        });
      }
    }

    if (
      block.template.streakTaskKey === 'cpp-neetcode' &&
      block.state === 'ACTIVE_UNSTARTED'
    ) {
      const graceEnd = formatISTTime(
        new Date(parseISTTime(date, block.template.startTime).getTime() + 5 * 60 * 1000)
      );
      if (currentTime >= graceEnd) {
        const escalationKey = `escalation-${block.id}-${date}-${block.escalationCount}`;
        alerts.push({
          eventKey: escalationKey,
          payload: {
            title: 'C++ NeetCode NOT STARTED',
            message: `Block started at ${block.template.startTime}. ${block.escalationCount} escalations sent. START NOW.`,
            priority: 'high',
            tags: ['warning', 'books'],
          },
        });
        BlockRepository.incrementEscalation(block.id);
      }
    }

    if (
      block.state === 'MISSED' ||
      (block.state as string) === 'OVERRUN_VIOLATION'
    ) {
      alerts.push({
        eventKey: `missed-${block.id}-${date}`,
        payload: {
          title: `MISSED: ${block.template.title}`,
          message: `Block "${block.template.title}" was missed on ${date}.`,
          priority: 'high',
          tags: ['x'],
        },
      });
    }
  }
}
