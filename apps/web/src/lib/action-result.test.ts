import { describe, expect, it } from 'vitest';
import type { GuestFailure } from '@/modules/booking';
import { failureMessage, toActionResult } from './action-result';

const failures: readonly GuestFailure[] = [
  { ok: false, code: 'RATE_LIMITED', retryAfterSeconds: 90 },
  { ok: false, code: 'VALIDATION', fieldErrors: [] },
  { ok: false, code: 'UNPROCESSABLE', reason: 'slot-unavailable', unavailableIndexes: [1] },
  { ok: false, code: 'UNPROCESSABLE', reason: 'request-limit-reached' },
  { ok: false, code: 'UNPROCESSABLE', reason: 'services-unavailable' },
  { ok: false, code: 'UNPROCESSABLE', reason: 'idempotency-conflict' },
  { ok: false, code: 'UNAVAILABLE' },
  { ok: false, code: 'NOT_FOUND' },
];

describe('failureMessage', () => {
  it('has its own words for every failure', () => {
    const texts = failures.map(failureMessage);
    expect(new Set(texts).size).toBe(failures.length);
    for (const text of texts) expect(text.length).toBeGreaterThan(10);
  });

  it('rounds a wait up to whole minutes, at least one', () => {
    const limited = (retryAfterSeconds: number) =>
      failureMessage({ ok: false, code: 'RATE_LIMITED', retryAfterSeconds });
    expect(limited(1)).toContain('about 1 minute ');
    expect(limited(60)).toContain('about 1 minute ');
    expect(limited(61)).toContain('about 2 minutes ');
    expect(limited(1200)).toContain('about 20 minutes ');
  });

  it('never says why a time is gone or what an address has (BR-BKG-012, KI-27)', () => {
    const texts = failures.map(failureMessage).join(' ');
    for (const word of ['booked', 'blocked', 'another customer', '@'])
      expect(texts).not.toContain(word);
  });
});

describe('toActionResult', () => {
  it('shapes the data of a success', () => {
    expect(toActionResult({ ok: true, data: 2 }, (n) => `got ${n}`)).toEqual({
      ok: true,
      data: 'got 2',
    });
  });

  it('keeps the facts of a failure and adds its message', () => {
    const result = toActionResult<number, number>(
      { ok: false, code: 'UNPROCESSABLE', reason: 'slot-unavailable', unavailableIndexes: [0, 2] },
      (n) => n,
    );
    expect(result).toMatchObject({ ok: false, code: 'UNPROCESSABLE', unavailableIndexes: [0, 2] });
    expect(result).toHaveProperty('message', expect.stringContaining('no longer available'));
  });
});
