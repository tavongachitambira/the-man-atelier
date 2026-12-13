import { describe, expect, it } from 'vitest';
import { healthResponseSchema, readinessResponseSchema } from './health';

describe('healthResponseSchema', () => {
  it('accepts the liveness body', () => {
    expect(healthResponseSchema.parse({ status: 'ok' })).toEqual({ status: 'ok' });
  });

  it('rejects unknown fields so the endpoint cannot leak internals by accident', () => {
    expect(healthResponseSchema.safeParse({ status: 'ok', version: '1.2.3' }).success).toBe(false);
  });
});

describe('readinessResponseSchema', () => {
  it('accepts ok and unavailable bodies', () => {
    expect(
      readinessResponseSchema.safeParse({ status: 'ok', checks: { database: 'ok' } }).success,
    ).toBe(true);
    expect(
      readinessResponseSchema.safeParse({ status: 'unavailable', checks: { database: 'failed' } })
        .success,
    ).toBe(true);
  });

  it('rejects a missing database check', () => {
    expect(readinessResponseSchema.safeParse({ status: 'ok', checks: {} }).success).toBe(false);
  });
});
