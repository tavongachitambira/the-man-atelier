import { describe, expect, it } from 'vitest';
import { appointmentRequestSchema, normalisePhone } from './appointment-request';

const KEY = '3f2b8c1e-9d4a-4e7b-8a6c-1d2e3f4a5b6c';
const valid = {
  idempotencyKey: KEY,
  serviceSlugs: ['haircut'],
  preferredStarts: [1_800_000_000_000],
  name: 'Asha Rao',
  email: 'asha@example.com',
  phone: '98765 43210',
};

describe('normalisePhone', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['98765 43210', '+919876543210'],
    ['98765-43210', '+919876543210'],
    ['(98765) 43210', '+919876543210'],
    ['098765 43210', '+919876543210'],
    ['919876543210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['+91-98765-43210', '+919876543210'],
    ['0091 98765 43210', '+919876543210'],
    ['  +91 98765 43210  ', '+919876543210'],
    ['+44 20 7183 8750', '+442071838750'],
    ['+1 (415) 555-2671', '+14155552671'],
    ['0044 20 7183 8750', '+442071838750'],
  ])('turns %j into %s', (typed, expected) => {
    expect(normalisePhone(typed)).toBe(expected);
  });

  it.each([
    ['empty', ''],
    ['spaces only', '   '],
    ['letters', 'call me'],
    ['letters inside', '98765abcde'],
    ['nine digits', '987654321'],
    ['eleven digits that are not 0 and ten digits', '19876543210'],
    ['a plus on its own', '+'],
    ['two plus signs', '++919876543210'],
    ['a plus in the middle', '9198+76543210'],
    ['a zero country code', '+0123456789'],
    ['too short for E.164', '+91987'],
    ['more than fifteen digits', '+1234567890123456'],
    ['a national number starting with zero zero', '0098765'],
  ])('refuses %s', (_label, typed) => {
    expect(normalisePhone(typed)).toBeNull();
  });
});

describe('appointmentRequestSchema', () => {
  it('accepts a complete request and normalises it', () => {
    const parsed = appointmentRequestSchema.parse({
      ...valid,
      name: '  Asha Rao  ',
      email: '  Asha.Rao@Example.COM ',
    });
    expect(parsed).toEqual({
      idempotencyKey: KEY,
      serviceSlugs: ['haircut'],
      preferredStarts: [1_800_000_000_000],
      name: 'Asha Rao',
      email: 'asha.rao@example.com',
      phone: '+919876543210',
    });
  });

  it('accepts start times sent as digit strings (a form field) and strips unknown fields', () => {
    const parsed = appointmentRequestSchema.parse({
      ...valid,
      preferredStarts: ['1800000000000', 1_800_000_900_000],
      isAdmin: true,
    });
    expect(parsed.preferredStarts).toEqual([1_800_000_000_000, 1_800_000_900_000]);
    expect(parsed).not.toHaveProperty('isAdmin');
  });

  it('takes one to three services and one to three times', () => {
    const slugs = ['haircut', 'colour', 'treatment', 'styling'];
    const starts = [1_800_000_000_000, 1_800_000_900_000, 1_800_001_800_000, 1_800_002_700_000];
    expect(
      appointmentRequestSchema.safeParse({ ...valid, serviceSlugs: slugs.slice(0, 3) }).success,
    ).toBe(true);
    expect(appointmentRequestSchema.safeParse({ ...valid, serviceSlugs: slugs }).success).toBe(
      false,
    );
    expect(appointmentRequestSchema.safeParse({ ...valid, serviceSlugs: [] }).success).toBe(false);
    expect(
      appointmentRequestSchema.safeParse({ ...valid, preferredStarts: starts.slice(0, 3) }).success,
    ).toBe(true);
    expect(appointmentRequestSchema.safeParse({ ...valid, preferredStarts: starts }).success).toBe(
      false,
    );
    expect(appointmentRequestSchema.safeParse({ ...valid, preferredStarts: [] }).success).toBe(
      false,
    );
  });

  it.each([
    ['a repeated service', { serviceSlugs: ['haircut', 'haircut'] }, 'serviceSlugs'],
    [
      'a repeated time',
      { preferredStarts: [1_800_000_000_000, 1_800_000_000_000] },
      'preferredStarts',
    ],
    ['a malformed service reference', { serviceSlugs: ['Not A Slug'] }, 'serviceSlugs'],
    ['a start time that is not a whole number', { preferredStarts: [1.5] }, 'preferredStarts'],
    ['a negative start time', { preferredStarts: [-1] }, 'preferredStarts'],
    [
      'a start time beyond the largest date',
      { preferredStarts: [8_640_000_000_000_001] },
      'preferredStarts',
    ],
    ['a start time that is text', { preferredStarts: ['tomorrow'] }, 'preferredStarts'],
    ['a short idempotency key', { idempotencyKey: 'short' }, 'idempotencyKey'],
    ['an idempotency key with a space', { idempotencyKey: 'a'.repeat(15) + ' ' }, 'idempotencyKey'],
    ['a blank name', { name: '   ' }, 'name'],
    ['a 101-character name', { name: 'a'.repeat(101) }, 'name'],
    ['an address without an at sign', { email: 'asha.example.com' }, 'email'],
    ['an address with a space', { email: 'as ha@example.com' }, 'email'],
    ['an address with no dot in the domain', { email: 'asha@example' }, 'email'],
    ['an address over 254 characters', { email: `${'a'.repeat(250)}@example.com` }, 'email'],
    ['a phone number that is text', { phone: 'call me' }, 'phone'],
    ['an empty phone number', { phone: '' }, 'phone'],
  ])('refuses %s and names the field', (_label, override, field) => {
    const result = appointmentRequestSchema.safeParse({ ...valid, ...override });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.map((issue) => issue.path[0])).toContain(field);
  });

  it('does not echo what was typed in its messages', () => {
    const result = appointmentRequestSchema.safeParse({
      ...valid,
      email: 'secret-typed-value',
      phone: 'secret-phone',
    });
    expect(JSON.stringify(result.error?.issues)).not.toContain('secret');
  });
});
