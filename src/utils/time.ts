import { EVENT_DAYS, EVENT_META, SCHEDULE, type DayId, type ScheduleItem } from '../data/eventData';

/**
 * Parses an HH:MM CET (UTC+1 in January) string on a given YYYY-MM-DD date (defaults to opening day).
 */
export function raceDayDate(timeHHMM: string, dateIso: string = EVENT_META.dateIso): Date {
  return new Date(`${dateIso}T${timeHHMM}:00+01:00`);
}

export function getDefaultDayId(now: Date): DayId {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Brussels',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const todayIso = `${parts.find((p) => p.type === 'year')?.value}-${parts.find((p) => p.type === 'month')?.value}-${parts.find((p) => p.type === 'day')?.value}`;
  const match = EVENT_DAYS.find((d) => d.dateIso === todayIso);
  if (match) return match.id;
  if (now > raceDayDate('23:59', EVENT_META.endDateIso)) return 'sun';
  return 'sat';
}

export function isRaceDay(now: Date): boolean {
  const start = raceDayDate('00:00', EVENT_META.dateIso);
  const end = raceDayDate('23:59', EVENT_META.endDateIso);
  return now >= start && now <= end;
}

export function isEventActiveOrAfter(now: Date): boolean {
  // Keep Travel tab on "Getting There" during morning arrivals on each race day;
  // switch to "Heading Home" once the main afternoon racing starts (12:35 Fri, 13:10 Sat/Sun).
  const dayWindows: { dateIso: string; startHHMM: string }[] = [
    { dateIso: '2027-01-29', startHHMM: '12:35' },
    { dateIso: '2027-01-30', startHHMM: '13:10' },
    { dateIso: '2027-01-31', startHHMM: '13:10' },
  ];
  return dayWindows.some(
    ({ dateIso, startHHMM }) =>
      now >= raceDayDate(startHHMM, dateIso) && now <= raceDayDate('23:59', dateIso)
  );
}

export function formatTimeHHMM(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Brussels',
  });
}

export function subtractMinutesFromHHMM(
  timeHHMM: string,
  minutes: number,
  dateIso: string = EVENT_META.dateIso
): string {
  const target = raceDayDate(timeHHMM, dateIso);
  const leave = new Date(target.getTime() - minutes * 60_000);
  return formatTimeHHMM(leave);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function getCountdownParts(target: Date, now: Date) {
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  return { diffMs, days, hours, minutes };
}

export function getScheduleStatus(
  item: ScheduleItem,
  now: Date
): 'upcoming' | 'live' | 'completed' {
  const start = raceDayDate(item.time, item.dateIso);
  const end = item.endTime
    ? raceDayDate(item.endTime, item.dateIso)
    : new Date(start.getTime() + 45 * 60_000);
  if (now < start) return 'upcoming';
  if (now >= start && now <= end) return 'live';
  return 'completed';
}

export function getCurrentAndNextEvent(now: Date): {
  current: ScheduleItem | null;
  next: ScheduleItem | null;
} {
  let current: ScheduleItem | null = null;
  let next: ScheduleItem | null = null;

  for (const item of SCHEDULE) {
    const status = getScheduleStatus(item, now);
    if (status === 'live') {
      current = item;
    } else if (status === 'upcoming' && !next) {
      next = item;
    }
  }
  return { current, next };
}
