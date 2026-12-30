import { messages } from './messages';

// Display formatting for the public pages. Strings are assembled from Intl parts rather than taken whole,
// so a change of ICU version cannot quietly change the wording. Instants arrive as UTC milliseconds and are
// shown in the business time zone (ADR-0011); local dates are calendar labels and need no time zone.

const LOCALE = 'en-IN';

/** 90 becomes "1 hr 30 min", 45 "45 min", 120 "2 hr". */
export function formatDuration(minutes: number): string {
  if (!Number.isInteger(minutes) || minutes <= 0) {
    throw new RangeError('A duration must be a whole number of minutes above 0.');
  }
  const hours = Math.trunc(minutes / 60);
  const rest = minutes % 60;
  return [
    hours > 0 ? `${hours} ${messages.units.hour}` : '',
    rest > 0 ? `${rest} ${messages.units.minute}` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

const dayFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

const shortDayFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const part = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string =>
  parts.find((p) => p.type === type)?.value ?? '';

/** A YYYY-MM-DD local date as "Wednesday 16 December". */
export function formatDay(localDate: string): string {
  const parts = dayFormat.formatToParts(new Date(`${localDate}T00:00:00Z`));
  return `${part(parts, 'weekday')} ${part(parts, 'day')} ${part(parts, 'month')}`;
}

/** A YYYY-MM-DD local date as "Wed 16 Dec", for places with little room. */
export function formatShortDay(localDate: string): string {
  const parts = shortDayFormat.formatToParts(new Date(`${localDate}T00:00:00Z`));
  return `${part(parts, 'weekday')} ${part(parts, 'day')} ${part(parts, 'month')}`;
}

/** The wall-clock time of an instant in a time zone, as "10:30 am". */
export function formatClock(instantMs: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat(LOCALE, {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h12',
  }).formatToParts(instantMs);
  return `${part(parts, 'hour')}:${part(parts, 'minute')} ${part(parts, 'dayPeriod').toLowerCase()}`;
}

/** The long name of a time zone at an instant, as "India Standard Time". */
export function formatZoneName(timeZone: string, instantMs: number): string {
  const parts = new Intl.DateTimeFormat(LOCALE, { timeZone, timeZoneName: 'long' }).formatToParts(
    instantMs,
  );
  return part(parts, 'timeZoneName') || timeZone;
}

/** "A", "A and B", "A, B and C". */
export function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** The calendar date ("2026-12-16") of an instant in a time zone. */
export function localDateOfInstant(instantMs: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instantMs);
  return `${part(parts, 'year')}-${part(parts, 'month')}-${part(parts, 'day')}`;
}

/** "Wednesday 16 December, 10:00 am", in a time zone. */
export const formatInstant = (instantMs: number, timeZone: string): string =>
  `${formatDay(localDateOfInstant(instantMs, timeZone))}, ${formatClock(instantMs, timeZone)}`;

/** "Wed 16 Dec, 10:00 am": a time that still says its date once a list is closed. */
export const formatShortInstant = (instantMs: number, timeZone: string): string =>
  `${formatShortDay(localDateOfInstant(instantMs, timeZone))}, ${formatClock(instantMs, timeZone)}`;
