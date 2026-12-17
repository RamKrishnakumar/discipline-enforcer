import { format } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

export const IST_ZONE = 'Asia/Kolkata';

export function nowIST(): Date {
  return toZonedTime(new Date(), IST_ZONE);
}

export function todayIST(): string {
  return format(nowIST(), 'yyyy-MM-dd');
}

export function parseISTTime(date: string, time: string): Date {
  const dateTimeStr = `${date}T${time}:00`;
  return fromZonedTime(dateTimeStr, IST_ZONE);
}

export function formatISTTime(date: Date): string {
  const zoned = toZonedTime(date, IST_ZONE);
  return format(zoned, 'HH:mm');
}

export function formatISTDate(date: Date): string {
  const zoned = toZonedTime(date, IST_ZONE);
  return format(zoned, 'yyyy-MM-dd');
}

export function isWithinISTHours(start: number, end: number): boolean {
  const zoned = nowIST();
  const hour = zoned.getHours();
  return hour >= start && hour < end;
}
