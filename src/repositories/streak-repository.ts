import { prisma } from '@/lib/prisma';
import type { TaskStreak } from '@prisma/client';

export class StreakRepository {
  static async getStreak(taskKey: string): Promise<TaskStreak | null> {
    return prisma.taskStreak.findUnique({ where: { taskKey } });
  }

  static async getAllStreaks(): Promise<TaskStreak[]> {
    return prisma.taskStreak.findMany({ orderBy: { taskKey: 'asc' } });
  }

  static async updateStreak(
    taskKey: string,
    data: {
      currentStreak: number;
      longestStreak: number;
      lastCompletedDate: string;
      lastCheckedDate: string;
    }
  ): Promise<TaskStreak> {
    return prisma.taskStreak.upsert({
      where: { taskKey },
      update: data,
      create: { taskKey, ...data },
    });
  }
}
