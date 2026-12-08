import { EVENT_DAYS, EVENT_META, SCHEDULE, type DayId, type ScheduleItem } from '../data/eventData';

/**
 * Parses a YYYY-MM-DD date and HH:MM CET (UTC+1 in January) string into a Date object.
 */
export function eventDateTime(dateIso: string, timeHHMM: string): Date {
  return new Date(`${dateIso}T${timeHHMM}:00+01:00`);
}

export function getBrusselsDateIso(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: EVENT_META.ianaTimezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2027';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '29';
  return `${year}-${month}-${day}`;
}

export function isEventWeekendActive(now: Date): boolean {
  const start = eventDateTime(EVENT_META.startDateIso, '08:30');
  const end = eventDateTime(EVENT_META.endDateIso, '23:59');
  return now >= start && now <= end;
}

export function getDefaultDayId(now: Date): DayId {
  const todayIso = getBrusselsDateIso(now);
  const match = EVENT_DAYS.find((d) => d.dateIso === todayIso);
  if (match) return match.id;
  if (now > eventDateTime(EVENT_META.endDateIso, '23:59')) return 'sun';
  return 'sat';
}

export function formatTimeCET(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: EVENT_META.ianaTimezone,
  });
}

export function subtractMinutesFromEventTime(
  dateIso: string,
  timeHHMM: string,
  minutes: number
): string {
  const target = eventDateTime(dateIso, timeHHMM);
  const leave = new Date(target.getTime() - minutes * 60_000);
  return formatTimeCET(leave);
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
  const start = eventDateTime(item.dateIso, item.time);
  const end = item.endTime
    ? eventDateTime(item.dateIso, item.endTime)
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
