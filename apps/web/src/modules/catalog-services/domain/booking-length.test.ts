import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  bookingLengthMinutes,
  MAX_SERVICES_PER_REQUEST,
  ServiceSelectionError,
} from './booking-length';

// TC-BKG-015: multi-service duration = sum + buffers (BR-BKG-011).

describe('bookingLengthMinutes (TC-BKG-015)', () => {
  it('is the duration plus the buffer for one service', () => {
    expect(bookingLengthMinutes([{ durationMinutes: 60, bufferMinutes: 15 }])).toBe(75);
  });

  it('adds one buffer per service for several services', () => {
    expect(
      bookingLengthMinutes([
        { durationMinutes: 60, bufferMinutes: 10 },
        { durationMinutes: 30, bufferMinutes: 0 },
        { durationMinutes: 90, bufferMinutes: 15 },
      ]),
    ).toBe(60 + 10 + 30 + 0 + 90 + 15);
  });

  it('allows a service with no buffer', () => {
    expect(bookingLengthMinutes([{ durationMinutes: 45, bufferMinutes: 0 }])).toBe(45);
  });

  it('refuses no services and more than three', () => {
    expect(() => bookingLengthMinutes([])).toThrow(ServiceSelectionError);
    const four = Array.from({ length: MAX_SERVICES_PER_REQUEST + 1 }, () => ({
      durationMinutes: 30,
      bufferMinutes: 0,
    }));
    expect(() => bookingLengthMinutes(four)).toThrow(ServiceSelectionError);
  });

  it.each([
    [0, 0],
    [-30, 0],
    [30.5, 0],
    [Number.NaN, 0],
    [30, -1],
    [30, 1.5],
  ])('refuses duration %s with buffer %s', (durationMinutes, bufferMinutes) => {
    expect(() => bookingLengthMinutes([{ durationMinutes, bufferMinutes }])).toThrow(
      ServiceSelectionError,
    );
  });

  it('equals the plain sum for any one to three services, in any order', () => {
    const timing = fc.record({
      durationMinutes: fc.integer({ min: 1, max: 600 }),
      bufferMinutes: fc.integer({ min: 0, max: 120 }),
    });
    fc.assert(
      fc.property(fc.array(timing, { minLength: 1, maxLength: 3 }), (services) => {
        const expected = services.reduce((sum, s) => sum + s.durationMinutes + s.bufferMinutes, 0);
        expect(bookingLengthMinutes(services)).toBe(expected);
        expect(bookingLengthMinutes([...services].reverse())).toBe(expected);
      }),
    );
  });
});
