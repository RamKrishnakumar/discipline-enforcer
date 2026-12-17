import { differenceInCalendarDays, parseISO } from 'date-fns';

export function evaluateDailyStreak(
  lastCompletedDate: string | null,
  todayIST: string,
  currentStreak: number
): { newStreak: number; broken: boolean } {
  if (!lastCompletedDate) {
    return { newStreak: 0, broken: currentStreak > 0 };
  }

  const diff = differenceInCalendarDays(
    parseISO(todayIST),
    parseISO(lastCompletedDate)
  );

  if (diff === 0) {
    return { newStreak: currentStreak, broken: false };
  }
  if (diff === 1) {
    return { newStreak: currentStreak, broken: false };
  }
  return { newStreak: 0, broken: true };
}

export function evaluateCadenceStreak(
  lastCompletedDate: string | null,
  todayIST: string,
  windowDays: number,
  currentStreak: number
): { newStreak: number; broken: boolean } {
  if (!lastCompletedDate) {
    return { newStreak: 0, broken: currentStreak > 0 };
  }

  const diff = differenceInCalendarDays(
    parseISO(todayIST),
    parseISO(lastCompletedDate)
  );

  if (diff <= windowDays) {
    return { newStreak: currentStreak, broken: false };
  }
  return { newStreak: 0, broken: true };
}

export function getMostOverdueProject(
  rotationProjects: string[],
  completionDates: Map<string, string | null>
): string {
  let mostOverdue = rotationProjects[0];
  let oldestDate: Date | null = null;

  for (const project of rotationProjects) {
    const dateStr = completionDates.get(project) ?? null;
    if (!dateStr) {
      return project;
    }
    const date = parseISO(dateStr);
    if (!oldestDate || date < oldestDate) {
      oldestDate = date;
      mostOverdue = project;
    }
  }

  return mostOverdue;
}

export function incrementStreak(current: number): number {
  return current + 1;
}

export function resetStreak(): number {
  return 0;
}
