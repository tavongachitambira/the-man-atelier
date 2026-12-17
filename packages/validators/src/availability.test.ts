import { describe, expect, it } from 'vitest';
import { availabilityQuerySchema, localDateSchema, serviceSlugSchema } from './availability';

describe('availabilityQuerySchema', () => {
  it('accepts one to three services and an optional start date', () => {
    expect(availabilityQuerySchema.safeParse({ services: ['a'] }).success).toBe(true);
    expect(
      availabilityQuerySchema.safeParse({ services: ['a', 'b-2', 'c3'], from: '2027-02-28' })
        .success,
    ).toBe(true);
  });

  it('refuses no services, more than three, and a bad date', () => {
    expect(availabilityQuerySchema.safeParse({ services: [] }).success).toBe(false);
    expect(availabilityQuerySchema.safeParse({ services: ['a', 'b', 'c', 'd'] }).success).toBe(
      false,
    );
    expect(availabilityQuerySchema.safeParse({ services: ['a'], from: '2027-02-30' }).success).toBe(
      false,
    );
  });
});

describe('serviceSlugSchema and localDateSchema', () => {
  it.each(['a', 'dev-default-service-1', 'x9'])('accepts slug %s', (slug) => {
    expect(serviceSlugSchema.safeParse(slug).success).toBe(true);
  });

  it.each([
    '',
    'Upper',
    'two words',
    '-lead',
    'trail-',
    'dou--ble',
    'a'.repeat(81),
    "o'brien",
    '../etc',
  ])('refuses slug %j', (slug) => {
    expect(serviceSlugSchema.safeParse(slug).success).toBe(false);
  });

  it.each(['2026-12-16', '2028-02-29'])('accepts date %s', (date) => {
    expect(localDateSchema.safeParse(date).success).toBe(true);
  });

  it.each(['2027-02-29', '2027-13-01', '2027-2-3', '', 'tomorrow', '2027-02-28T00:00:00Z'])(
    'refuses date %j',
    (date) => {
      expect(localDateSchema.safeParse(date).success).toBe(false);
    },
  );
});
