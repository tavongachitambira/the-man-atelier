import { describe, expect, it } from 'vitest';
import { addDays, assertTimeZone, instantAt, isLocalDate, localDateOf, weekdayOf } from './time';

const KOLKATA = 'Asia/Kolkata';
const NEW_YORK = 'America/New_York';

describe('time helpers (ADR-0011)', () => {
  it('converts a local date and minute to a UTC instant in the business time zone', () => {
    // 10:00 IST is 04:30 UTC (UTC+05:30).
    expect(instantAt('2026-12-16', 10 * 60, KOLKATA)).toBe(Date.UTC(2026, 11, 16, 4, 30));
    expect(instantAt('2026-12-16', 0, KOLKATA)).toBe(Date.UTC(2026, 11, 15, 18, 30));
  });

  it('treats minute 1440 as the following local midnight', () => {
    expect(instantAt('2026-12-16', 1440, KOLKATA)).toBe(instantAt('2026-12-17', 0, KOLKATA));
    expect(instantAt('2026-12-31', 1440, KOLKATA)).toBe(instantAt('2027-01-01', 0, KOLKATA));
  });

  it('finds the local date of an instant on both sides of local midnight', () => {
    expect(localDateOf(Date.UTC(2026, 11, 16, 18, 29, 59, 999), KOLKATA)).toBe('2026-12-16');
    expect(localDateOf(Date.UTC(2026, 11, 16, 18, 30), KOLKATA)).toBe('2026-12-17');
    expect(localDateOf(Date.UTC(2026, 11, 16, 18, 30), 'UTC')).toBe('2026-12-16');
  });

  it('numbers weekdays from Sunday = 0', () => {
    expect(weekdayOf('2026-12-13')).toBe(0); // Sunday
    expect(weekdayOf('2026-12-14')).toBe(1);
    expect(weekdayOf('2026-12-16')).toBe(3);
    expect(weekdayOf('2026-12-19')).toBe(6); // Saturday
  });

  it('adds days across month, year and leap-day boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(addDays('2026-12-16', 0)).toBe('2026-12-16');
  });

  it('validates local dates strictly', () => {
    expect(isLocalDate('2027-02-28')).toBe(true);
    for (const bad of [
      '2027-02-30',
      '2027-2-3',
      '',
      'tomorrow',
      '2027-13-01',
      '2027-02-28T00:00',
    ]) {
      expect(isLocalDate(bad)).toBe(false);
    }
  });

  it('rejects an unknown time zone', () => {
    expect(() => assertTimeZone(KOLKATA)).not.toThrow();
    expect(() => assertTimeZone('Mars/Olympus_Mons')).toThrow(RangeError);
  });

  it('resolves a local time skipped by a clock change to the first valid instant after the gap', () => {
    // New York, 2027-03-14: clocks go from 02:00 to 03:00, so 02:30 does not exist.
    expect(instantAt('2027-03-14', 150, NEW_YORK)).toBe(Date.UTC(2027, 2, 14, 7, 30));
  });

  it('resolves a local time that happens twice to its first occurrence', () => {
    // New York, 2027-11-07: 01:30 happens at 05:30 UTC (EDT) and again at 06:30 UTC (EST).
    expect(instantAt('2027-11-07', 90, NEW_YORK)).toBe(Date.UTC(2027, 10, 7, 5, 30));
  });
});
