import type { NotificationChannel, NotificationPayload } from '@/domain/types';
import { NtfyChannel, WhatsAppChannel, WebPushChannel } from './channels';
import { NotificationRepository } from '@/repositories/notification-repository';

export class NotificationDispatcher {
  private channels: NotificationChannel[];

  constructor() {
    const all: NotificationChannel[] = [
      new NtfyChannel(),
      new WhatsAppChannel(),
      new WebPushChannel(),
    ];
    this.channels = all.filter((ch) => ch.isConfigured());
  }

  async dispatch(
    eventKey: string,
    payload: NotificationPayload,
    channelNames?: string[]
  ): Promise<void> {
    const targets = channelNames
      ? this.channels.filter((ch) => channelNames.includes(ch.name))
      : this.channels;

    for (const channel of targets) {
      const sent = await NotificationRepository.hasBeenSent(channel.name, eventKey);
      if (sent) continue;

      const success = await channel.send(payload);
      if (success) {
        await NotificationRepository.logSent(channel.name, eventKey);
      }
    }
  }

  async dispatchAll(eventKey: string, payload: NotificationPayload): Promise<void> {
    return this.dispatch(eventKey, payload);
  }
}
