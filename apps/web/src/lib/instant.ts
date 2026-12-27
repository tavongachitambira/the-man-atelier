import { formatClock, formatDay } from '@/i18n/format';

/** The calendar date ("2026-12-16") of an instant in a time zone. */
export function localDateOfInstant(instantMs: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instantMs);
  const part = (type: 'year' | 'month' | 'day') => parts.find((p) => p.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/** "Wednesday 16 December, 10:00 am", in the business time zone. */
export const formatInstant = (instantMs: number, timeZone: string): string =>
  `${formatDay(localDateOfInstant(instantMs, timeZone))}, ${formatClock(instantMs, timeZone)}`;
