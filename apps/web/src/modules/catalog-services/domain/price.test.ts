import { describe, expect, it } from 'vitest';
import { describePrice } from './price';

describe('describePrice (BR-PRC-001)', () => {
  it('describes each price type with formatted amounts', () => {
    expect(
      describePrice({ priceType: 'FIXED', priceMinPaise: 100_000, priceMaxPaise: 100_000 }),
    ).toEqual({
      kind: 'fixed',
      amount: '₹1,000',
    });
    expect(
      describePrice({ priceType: 'FROM', priceMinPaise: 150_000, priceMaxPaise: null }),
    ).toEqual({
      kind: 'from',
      amount: '₹1,500',
    });
    expect(
      describePrice({ priceType: 'RANGE', priceMinPaise: 200_000, priceMaxPaise: 350_000 }),
    ).toEqual({
      kind: 'range',
      min: '₹2,000',
      max: '₹3,500',
    });
    expect(
      describePrice({ priceType: 'CONSULTATION', priceMinPaise: null, priceMaxPaise: null }),
    ).toEqual({
      kind: 'consultation',
    });
  });

  it.each([
    ['FIXED', 100, null],
    ['FIXED', 100, 200],
    ['FIXED', null, null],
    ['FROM', null, null],
    ['FROM', 100, 200],
    ['RANGE', 100, null],
    ['RANGE', 200, 100],
    ['CONSULTATION', 100, null],
  ] as const)(
    'throws for a %s price with min %s and max %s',
    (priceType, priceMinPaise, priceMaxPaise) => {
      expect(() => describePrice({ priceType, priceMinPaise, priceMaxPaise })).toThrow(RangeError);
    },
  );
});
