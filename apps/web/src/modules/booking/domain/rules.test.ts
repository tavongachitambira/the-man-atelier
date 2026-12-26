import { describe, expect, it } from 'vitest';
import {
  hasReachedOpenRequestCap,
  MANAGE_TOKEN_GRACE_DAYS,
  manageTokenExpiryMs,
  OPEN_REQUEST_CAP_UNVERIFIED,
  OPEN_REQUEST_CAP_VERIFIED,
  openRequestCap,
  replyDeadlineMs,
} from './rules';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const T0 = Date.UTC(2027, 0, 5, 4, 30);

describe('open-request cap (BR-BKG-005, proposed)', () => {
  it('is 1 for an unverified contact and 2 for a verified one', () => {
    expect(OPEN_REQUEST_CAP_UNVERIFIED).toBe(1);
    expect(OPEN_REQUEST_CAP_VERIFIED).toBe(2);
    expect(openRequestCap(false)).toBe(1);
    expect(openRequestCap(true)).toBe(2);
  });

  it.each([
    [0, false, false],
    [1, false, true],
    [2, false, true],
    [0, true, false],
    [1, true, false],
    [2, true, true],
    [3, true, true],
  ])('with %i open and verified=%s the cap is reached: %s', (open, verified, reached) => {
    expect(hasReachedOpenRequestCap(open, verified)).toBe(reached);
  });
});

describe('replyDeadlineMs (BR-BKG-004)', () => {
  it('adds the reply window to the submission time', () => {
    expect(replyDeadlineMs(T0, 24)).toBe(T0 + DAY);
    expect(replyDeadlineMs(T0, 48)).toBe(T0 + 2 * DAY);
    expect(replyDeadlineMs(T0, 0.5)).toBe(T0 + HOUR / 2);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuses a window of %s hours',
    (hours) => {
      expect(() => replyDeadlineMs(T0, hours)).toThrow(RangeError);
    },
  );
});

describe('manageTokenExpiryMs', () => {
  it('is the grace period after the end of the latest time asked for', () => {
    const latest = T0 + 10 * DAY;
    expect(MANAGE_TOKEN_GRACE_DAYS).toBe(30);
    expect(manageTokenExpiryMs([T0 + DAY, latest, T0 + 3 * DAY], 90)).toBe(
      latest + 90 * 60_000 + 30 * DAY,
    );
  });

  it('works with a single time and refuses none', () => {
    expect(manageTokenExpiryMs([T0], 60)).toBe(T0 + HOUR + 30 * DAY);
    expect(() => manageTokenExpiryMs([], 60)).toThrow(RangeError);
  });
});
