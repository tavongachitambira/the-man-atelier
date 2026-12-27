import { describe, expect, it } from 'vitest';
import { hashRequest } from './request-hash';

const form = {
  serviceSlugs: ['haircut'],
  preferredStarts: [1_800_000_000_000],
  name: 'Asha Rao',
  email: 'asha@example.com',
  phone: '+919876543210',
};

describe('hashRequest', () => {
  it('is 64 lower-case hex characters, the same every time for the same form', () => {
    expect(hashRequest(form)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashRequest({ ...form })).toBe(hashRequest(form));
  });

  it('changes when anything in the form changes', () => {
    const seen = new Set([
      hashRequest(form),
      hashRequest({ ...form, serviceSlugs: ['colour'] }),
      hashRequest({ ...form, preferredStarts: [1_800_000_000_001] }),
      hashRequest({ ...form, name: 'Asha R.' }),
      hashRequest({ ...form, email: 'asha@example.org' }),
      hashRequest({ ...form, phone: '+919876543211' }),
    ]);
    expect(seen.size).toBe(6);
  });

  it('holds no readable part of the form', () => {
    const hash = hashRequest(form);
    for (const part of ['Asha', 'asha@example.com', '9876543210', 'haircut'])
      expect(hash).not.toContain(part);
  });
});
