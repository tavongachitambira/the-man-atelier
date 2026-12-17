// How Prisma hands us PostgreSQL `time` and `date` columns: as JavaScript Date values on 1970-01-01 (time)
// or at UTC midnight (date), always read in UTC. Pinned by packages/database/test/catalogue-availability.
// A `time(0)` column holds whole seconds; the engine works in whole minutes.

/**
 * Minutes after local midnight for a `time` column. Seconds never occur in owner-entered hours (the settings
 * form takes minutes), but if one did, round so the window can only shrink: a start rounds up, an end rounds
 * down. Never offer a minute the owner did not open.
 */
export function minuteOfDay(value: Date, round: 'start' | 'end'): number {
  const seconds = value.getUTCHours() * 3600 + value.getUTCMinutes() * 60 + value.getUTCSeconds();
  return round === 'start' ? Math.ceil(seconds / 60) : Math.floor(seconds / 60);
}

/** YYYY-MM-DD for a `date` column. */
export function localDateOfColumn(value: Date): string {
  return value.toISOString().slice(0, 10);
}

/** The Date value a `date` column filter expects for a YYYY-MM-DD local date. */
export function dateColumnValue(localDate: string): Date {
  return new Date(`${localDate}T00:00:00.000Z`);
}
