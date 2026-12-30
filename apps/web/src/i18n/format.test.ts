import { describe, expect, it } from 'vitest';
import {
  formatClock,
  formatDay,
  formatDuration,
  formatShortDay,
  formatShortInstant,
  formatZoneName,
  joinList,
} from './format';

describe('formatDuration', () => {
  it.each([
    [30, '30 min'],
    [60, '1 hr'],
    [90, '1 hr 30 min'],
    [120, '2 hr'],
    [135, '2 hr 15 min'],
  ])('shows %s minutes as %s', (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });

  it.each([0, -5, 1.5, Number.NaN])('refuses %s', (minutes) => {
    expect(() => formatDuration(minutes)).toThrow(RangeError);
  });
});

describe('formatDay', () => {
  it('names the weekday, day and month of a local date, without a year', () => {
    expect(formatDay('2026-12-16')).toBe('Wednesday 16 December');
    expect(formatDay('2027-01-01')).toBe('Friday 1 January');
    expect(formatDay('2028-02-29')).toBe('Tuesday 29 February');
  });
});

describe('formatClock', () => {
  const kolkata = 'Asia/Kolkata';
  it('shows the wall-clock time in the given zone, not the machine zone', () => {
    expect(formatClock(Date.UTC(2026, 11, 16, 4, 30), kolkata)).toBe('10:00 am');
    expect(formatClock(Date.UTC(2026, 11, 16, 9, 0), kolkata)).toBe('2:30 pm');
    expect(formatClock(Date.UTC(2026, 11, 16, 4, 30), 'UTC')).toBe('4:30 am');
  });

  it('handles noon, midnight and the minutes before them', () => {
    expect(formatClock(Date.UTC(2026, 11, 16, 6, 30), kolkata)).toBe('12:00 pm');
    expect(formatClock(Date.UTC(2026, 11, 16, 18, 30), kolkata)).toBe('12:00 am');
    expect(formatClock(Date.UTC(2026, 11, 16, 18, 29), kolkata)).toBe('11:59 pm');
  });
});

describe('formatZoneName', () => {
  it('gives the long name of the business time zone', () => {
    expect(formatZoneName('Asia/Kolkata', Date.UTC(2026, 11, 16))).toBe('India Standard Time');
  });
});

describe('joinList', () => {
  it('joins one, two and three names in plain English', () => {
    expect(joinList([])).toBe('');
    expect(joinList(['A'])).toBe('A');
    expect(joinList(['A', 'B'])).toBe('A and B');
    expect(joinList(['A', 'B', 'C'])).toBe('A, B and C');
  });
});

describe('formatShortDay and formatShortInstant', () => {
  it('shorten the weekday and month but keep the date, so a closed list still says which day', () => {
    expect(formatShortDay('2026-12-16')).toBe('Wed 16 Dec');
    expect(formatShortDay('2027-01-01')).toBe('Fri 1 Jan');
  });

  it('give the date and clock time in the business zone, not the machine zone', () => {
    // 18:45 UTC on 15 December is 00:15 on the 16th in India.
    const instant = Date.parse('2026-12-15T18:45:00Z');
    expect(formatShortInstant(instant, 'Asia/Kolkata')).toBe('Wed 16 Dec, 12:15 am');
  });
});
