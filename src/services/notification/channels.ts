import type { NotificationChannel, NotificationPayload } from '@/domain/types';

const PRIORITY_MAP: Record<string, number> = {
  default: 3,
  high: 4,
  urgent: 5,
};

export class NtfyChannel implements NotificationChannel {
  name = 'ntfy';
  private topic: string;
  private server: string;

  constructor() {
    this.topic = process.env.NTFY_TOPIC || '';
    this.server = process.env.NTFY_SERVER || 'https://ntfy.sh';
  }

  isConfigured(): boolean {
    return this.topic.length > 0;
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isConfigured()) return false;

    try {
      const response = await fetch(`${this.server}/${this.topic}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: this.topic,
          title: payload.title,
          message: payload.message,
          priority: PRIORITY_MAP[payload.priority] ?? 3,
          tags: payload.tags ?? [],
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

export class WhatsAppChannel implements NotificationChannel {
  name = 'whatsapp';
  private apiKey: string;
  private phone: string;

  constructor() {
    this.apiKey = process.env.WHATSAPP_API_KEY || '';
    this.phone = process.env.WHATSAPP_PHONE || '';
  }

  isConfigured(): boolean {
    return this.apiKey.length > 0 && this.phone.length > 0;
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isConfigured()) return false;

    try {
      const text = `${payload.title}\n${payload.message}`;
      const url = `https://api.callmebot.com/whatsapp.php?phone=${this.phone}&text=${encodeURIComponent(text)}&apikey=${this.apiKey}`;
      const response = await fetch(url);
      return response.ok;
    } catch {
      return false;
    }
  }
}

export class WebPushChannel implements NotificationChannel {
  name = 'webpush';

  isConfigured(): boolean {
    return true;
  }

  async send(): Promise<boolean> {
    return true;
  }
}
