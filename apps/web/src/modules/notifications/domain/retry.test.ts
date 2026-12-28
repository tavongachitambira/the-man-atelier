import { describe, expect, it } from 'vitest';
import { MAX_ATTEMPTS, retryDelayMs, STALE_CLAIM_MS } from './retry';

describe('retry policy', () => {
  it('doubles from a minute and stops at an hour', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 30].map((n) => retryDelayMs(n) / 60_000)).toEqual([
      1, 2, 4, 8, 16, 32, 60, 60, 60,
    ]);
  });

  it('spreads the attempts over hours before giving up', () => {
    const total = Array.from({ length: MAX_ATTEMPTS - 1 }, (_v, i) => retryDelayMs(i + 1)).reduce(
      (a, b) => a + b,
      0,
    );
    expect(MAX_ATTEMPTS).toBe(8);
    expect(total / 3_600_000).toBeGreaterThan(2);
    expect(STALE_CLAIM_MS).toBe(600_000);
  });
});
