import { describe, expect, it } from 'vitest';
import { dateColumnValue, localDateOfColumn, minuteOfDay } from './time-columns';

describe('time column mapping', () => {
  it('reads whole minutes from a time value', () => {
    expect(minuteOfDay(new Date('1970-01-01T10:30:00.000Z'), 'start')).toBe(630);
    expect(minuteOfDay(new Date('1970-01-01T00:00:00.000Z'), 'start')).toBe(0);
    expect(minuteOfDay(new Date('1970-01-01T23:59:00.000Z'), 'end')).toBe(1439);
  });

  it('rounds stray seconds so a window can only shrink', () => {
    const odd = new Date('1970-01-01T10:00:30.000Z');
    expect(minuteOfDay(odd, 'start')).toBe(601);
    expect(minuteOfDay(odd, 'end')).toBe(600);
  });

  it('round-trips a date column', () => {
    expect(localDateOfColumn(dateColumnValue('2027-03-04'))).toBe('2027-03-04');
    expect(dateColumnValue('2027-03-04').toISOString()).toBe('2027-03-04T00:00:00.000Z');
  });
});
