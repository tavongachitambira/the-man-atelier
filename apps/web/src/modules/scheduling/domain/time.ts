// The only file in the codebase that touches Temporal: ADR-0011 asks for one date library, chosen once, and
// the choice is the platform's own Temporal (Node 26, no dependency; see the ADR's implementation notes).
// Everything else in the scheduling domain works on three plain representations:
//   instant     number  milliseconds since the Unix epoch (UTC)
//   local date  string  'YYYY-MM-DD' in the business time zone
//   minute      number  whole minutes after local midnight, 0..1440
// There is no arithmetic on local-time strings anywhere: local dates and minutes are converted to instants
// here, with the time zone passed in, never read from the machine.

export type EpochMs = number;
export type LocalDate = string;
/** 0 = Sunday ... 6 = Saturday (PostgreSQL extract(dow), JavaScript getDay()). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const MINUTES_PER_DAY = 1440;
export const MS_PER_MINUTE = 60_000;

const LOCAL_DATE_SHAPE = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date written exactly as YYYY-MM-DD (so 2027-02-30 is false). */
export function isLocalDate(value: string): boolean {
  if (!LOCAL_DATE_SHAPE.test(value)) return false;
  try {
    return Temporal.PlainDate.from(value, { overflow: 'reject' }).toString() === value;
  } catch {
    return false;
  }
}

/** Throws a RangeError for a time zone Temporal does not know. */
export function assertTimeZone(timeZone: string): void {
  Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO(timeZone);
}

/** The local calendar date of an instant in the given time zone. */
export function localDateOf(instantMs: EpochMs, timeZone: string): LocalDate {
  return Temporal.Instant.fromEpochMilliseconds(instantMs)
    .toZonedDateTimeISO(timeZone)
    .toPlainDate()
    .toString();
}

/** Calendar arithmetic on a local date (days may be negative). */
export function addDays(localDate: LocalDate, days: number): LocalDate {
  return Temporal.PlainDate.from(localDate).add({ days }).toString();
}

/** 0 = Sunday ... 6 = Saturday. */
export function weekdayOf(localDate: LocalDate): Weekday {
  // Temporal numbers Monday 1 ... Sunday 7; modulo 7 maps Sunday to 0.
  return (Temporal.PlainDate.from(localDate).dayOfWeek % 7) as Weekday;
}

/**
 * The instant at which the local clock in `timeZone` shows `minuteOfDay` on `localDate`.
 * 1440 means the following midnight (the exclusive end of a window that runs to the end of the day).
 * A local time that does not exist (the hour skipped when clocks go forward) resolves to the first valid
 * instant after the gap; a local time that happens twice resolves to its first occurrence.
 */
export function instantAt(localDate: LocalDate, minuteOfDay: number, timeZone: string): EpochMs {
  const day = Temporal.PlainDate.from(localDate);
  const endOfDay = minuteOfDay === MINUTES_PER_DAY;
  const minutes = endOfDay ? 0 : minuteOfDay;
  const plainTime = Temporal.PlainTime.from({
    hour: Math.trunc(minutes / 60),
    minute: minutes % 60,
  });
  return (endOfDay ? day.add({ days: 1 }) : day).toZonedDateTime({ timeZone, plainTime })
    .epochMilliseconds;
}
