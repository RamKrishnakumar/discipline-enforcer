import { prisma } from '@/lib/prisma';

function formatICSTime(dateStr: string, time: string): string {
  const [hour, min] = time.split(':');
  return `${dateStr.replace(/-/g, '')}T${hour}${min}00`;
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export async function generateICSFeed(): Promise<string> {
  const templates = await prisma.scheduleTemplate.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DisciplineEnforcer//Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Daily Discipline Schedule',
    'X-WR-TIMEZONE:Asia/Kolkata',
    '',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  for (const template of templates) {
    const uid = `${template.id}@discipline-enforcer`;
    const dtstart = formatICSTime(dateStr, template.startTime);
    const dtend = formatICSTime(dateStr, template.endTime);

    lines.push('');
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid}`);
    lines.push(`DTSTART;TZID=Asia/Kolkata:${dtstart}`);
    lines.push(`DTEND;TZID=Asia/Kolkata:${dtend}`);
    lines.push(`SUMMARY:${escapeICS(template.title)}`);

    if (template.description) {
      lines.push(`DESCRIPTION:${escapeICS(template.description)}`);
    }

    if (template.frequency === 'DAILY') {
      lines.push('RRULE:FREQ=DAILY');
    } else if (template.frequency === 'EVERY_N_DAYS' && template.frequencyDays) {
      lines.push(`RRULE:FREQ=DAILY;INTERVAL=${template.frequencyDays}`);
    }

    lines.push('BEGIN:VALARM');
    lines.push('TRIGGER:-PT10M');
    lines.push('ACTION:DISPLAY');
    lines.push(`DESCRIPTION:Starting soon: ${escapeICS(template.title)}`);
    lines.push('END:VALARM');

    if (template.isHardStop) {
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:PT0M');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:HARD STOP NOW: ${escapeICS(template.title)}`);
      lines.push('END:VALARM');
    }

    lines.push('END:VEVENT');
  }

  lines.push('');
  lines.push('END:VCALENDAR');

  return lines.join('\r\n');
}
