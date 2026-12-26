import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { estimateTotal, type PriceBounds } from './estimate';

const fixed = (paise: number): PriceBounds => ({ priceMinPaise: paise, priceMaxPaise: paise });
const range = (min: number, max: number): PriceBounds => ({
  priceMinPaise: min,
  priceMaxPaise: max,
});
const from = (min: number): PriceBounds => ({ priceMinPaise: min, priceMaxPaise: null });
const consultation: PriceBounds = { priceMinPaise: null, priceMaxPaise: null };

describe('estimateTotal', () => {
  it.each([
    ['nothing', [], { minPaise: null, maxPaise: null }],
    ['one fixed price', [fixed(50_000)], { minPaise: 50_000, maxPaise: 50_000 }],
    [
      'fixed prices add up',
      [fixed(50_000), fixed(120_000)],
      { minPaise: 170_000, maxPaise: 170_000 },
    ],
    [
      'ranges add up on both ends',
      [range(50_000, 90_000), range(10_000, 20_000)],
      { minPaise: 60_000, maxPaise: 110_000 },
    ],
    [
      'a fixed price and a range',
      [fixed(50_000), range(10_000, 20_000)],
      { minPaise: 60_000, maxPaise: 70_000 },
    ],
    [
      'a "from" price leaves the total open-ended',
      [from(80_000)],
      { minPaise: 80_000, maxPaise: null },
    ],
    [
      'a "from" price among fixed ones',
      [fixed(50_000), from(80_000)],
      { minPaise: 130_000, maxPaise: null },
    ],
    ['a consultation alone has no estimate', [consultation], { minPaise: null, maxPaise: null }],
    [
      'consultations alone have no estimate',
      [consultation, consultation],
      { minPaise: null, maxPaise: null },
    ],
    [
      'a consultation adds nothing and opens the total',
      [fixed(50_000), consultation],
      { minPaise: 50_000, maxPaise: null },
    ],
    [
      'free services count as zero',
      [fixed(0), fixed(30_000)],
      { minPaise: 30_000, maxPaise: 30_000 },
    ],
  ])('%s', (_label, prices, expected) => {
    expect(estimateTotal(prices)).toEqual(expected);
  });

  const priceArb = fc.oneof(
    fc.integer({ min: 0, max: 500_000 }).map(fixed),
    fc
      .tuple(fc.integer({ min: 0, max: 500_000 }), fc.integer({ min: 0, max: 500_000 }))
      .map(([a, b]) => range(Math.min(a, b), Math.max(a, b))),
    fc.integer({ min: 0, max: 500_000 }).map(from),
    fc.constant(consultation),
  );

  it('never gives a maximum without a minimum, or a maximum below the minimum (the database rule)', () => {
    fc.assert(
      fc.property(fc.array(priceArb, { maxLength: 3 }), (prices) => {
        const { minPaise, maxPaise } = estimateTotal(prices);
        if (maxPaise !== null) {
          expect(minPaise).not.toBeNull();
          expect(maxPaise).toBeGreaterThanOrEqual(minPaise ?? Infinity);
        }
        if (minPaise !== null) expect(minPaise).toBeGreaterThanOrEqual(0);
      }),
    );
  });

  it('does not depend on the order of the services', () => {
    fc.assert(
      fc.property(fc.array(priceArb, { maxLength: 3 }), (prices) => {
        expect(estimateTotal([...prices].reverse())).toEqual(estimateTotal(prices));
      }),
    );
  });

  it('only ever opens or leaves open the total when a consultation is added, and never raises it', () => {
    fc.assert(
      fc.property(fc.array(priceArb, { maxLength: 2 }), (prices) => {
        const before = estimateTotal(prices);
        const after = estimateTotal([...prices, consultation]);
        expect(after.minPaise).toBe(before.minPaise);
        expect(after.maxPaise).toBeNull();
      }),
    );
  });
});
