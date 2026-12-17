import { describe, expect, it } from 'vitest';
import { formatRupees } from './money';

describe('formatRupees', () => {
  it.each([
    [0, '₹0'],
    [5, '₹0.05'],
    [100, '₹1'],
    [1999, '₹19.99'],
    [150_000, '₹1,500'],
    [150_050, '₹1,500.50'],
    [10_000_000, '₹1,00,000'],
    [123_456_789, '₹12,34,567.89'],
  ])('formats %s paise as %s', (paise, expected) => {
    expect(formatRupees(paise)).toBe(expected);
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60])('refuses %s', (paise) => {
    expect(() => formatRupees(paise)).toThrow(RangeError);
  });
});
