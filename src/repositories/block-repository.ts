import { prisma } from '@/lib/prisma';
import type { DailyBlockInstance, ScheduleTemplate, BlockState } from '@prisma/client';

type BlockWithTemplate = DailyBlockInstance & { template: ScheduleTemplate };

export class BlockRepository {
  static async getOrCreateDailyInstances(date: string): Promise<BlockWithTemplate[]> {
    const existing = await prisma.dailyBlockInstance.findMany({
      where: { date },
      include: { template: true },
      orderBy: { template: { sortOrder: 'asc' } },
    });

    if (existing.length > 0) return existing;

    const templates = await prisma.scheduleTemplate.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    const toCreate: { templateId: string; date: string }[] = [];

    for (const template of templates) {
      if (template.frequency === 'EVERY_N_DAYS' && template.frequencyDays) {
        const lastInstance = await prisma.dailyBlockInstance.findFirst({
          where: { templateId: template.id },
          orderBy: { date: 'desc' },
        });
        if (lastInstance) {
          const lastDate = new Date(lastInstance.date);
          const today = new Date(date);
          const diffDays = Math.floor(
            (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (diffDays < (template.frequencyDays ?? 1)) continue;
        }
      }
      toCreate.push({ templateId: template.id, date });
    }

    if (toCreate.length > 0) {
      await prisma.dailyBlockInstance.createMany({ data: toCreate });
    }

    return prisma.dailyBlockInstance.findMany({
      where: { date },
      include: { template: true },
      orderBy: { template: { sortOrder: 'asc' } },
    });
  }

  static async updateBlockState(
    id: string,
    state: BlockState,
    extra?: {
      proofOfWork?: string;
      startedAt?: Date;
      completedAt?: Date;
      confirmationAt?: Date;
    }
  ): Promise<DailyBlockInstance> {
    return prisma.dailyBlockInstance.update({
      where: { id },
      data: { state, ...extra },
    });
  }

  static async incrementEscalation(id: string): Promise<void> {
    await prisma.dailyBlockInstance.update({
      where: { id },
      data: { escalationCount: { increment: 1 } },
    });
  }

  static async getBlockWithTemplate(id: string): Promise<BlockWithTemplate> {
    return prisma.dailyBlockInstance.findUniqueOrThrow({
      where: { id },
      include: { template: true },
    });
  }
}
