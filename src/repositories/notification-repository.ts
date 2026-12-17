import { prisma } from '@/lib/prisma';
import type { NotificationLog } from '@prisma/client';
import { todayIST } from '@/lib/timezone';

export class NotificationRepository {
  static async hasBeenSent(channel: string, eventKey: string): Promise<boolean> {
    const entry = await prisma.notificationLog.findUnique({
      where: { channel_eventKey: { channel, eventKey } },
    });
    return entry !== null;
  }

  static async logSent(
    channel: string,
    eventKey: string,
    templateId?: string,
    date?: string
  ): Promise<void> {
    await prisma.notificationLog.create({
      data: {
        channel,
        eventKey,
        templateId: templateId ?? null,
        date: date ?? todayIST(),
      },
    });
  }

  static async getLogsByDate(date: string): Promise<NotificationLog[]> {
    return prisma.notificationLog.findMany({ where: { date } });
  }
}
