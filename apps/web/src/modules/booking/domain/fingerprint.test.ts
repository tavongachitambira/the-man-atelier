import { describe, expect, it } from 'vitest';
import { canonicalRequestText, type RequestFingerprintInput } from './fingerprint';

const base: RequestFingerprintInput = {
  serviceSlugs: ['haircut', 'colour'],
  preferredStarts: [1_800_000_000_000, 1_800_000_900_000],
  name: 'Asha Rao',
  email: 'asha@example.com',
  phone: '+919876543210',
};

describe('canonicalRequestText', () => {
  it('is the same for the same form, however the object was built', () => {
    const reordered: RequestFingerprintInput = {
      phone: base.phone,
      email: base.email,
      name: base.name,
      preferredStarts: [...base.preferredStarts],
      serviceSlugs: [...base.serviceSlugs],
    };
    expect(canonicalRequestText(reordered)).toBe(canonicalRequestText(base));
  });

  it('has a fixed shape: a version, then the fields in a set order', () => {
    expect(canonicalRequestText(base)).toBe(
      '{"v":1,"serviceSlugs":["haircut","colour"],"preferredStarts":[1800000000000,1800000900000],"name":"Asha Rao","email":"asha@example.com","phone":"+919876543210"}',
    );
  });

  it.each([
    ['a service', { serviceSlugs: ['haircut', 'treatment'] }],
    ['the order of the services', { serviceSlugs: ['colour', 'haircut'] }],
    ['one service fewer', { serviceSlugs: ['haircut'] }],
    ['a time', { preferredStarts: [1_800_000_000_000, 1_800_000_900_001] }],
    [
      'the order of the times (the preferred one comes first)',
      { preferredStarts: [1_800_000_900_000, 1_800_000_000_000] },
    ],
    ['one time fewer', { preferredStarts: [1_800_000_000_000] }],
    ['the name', { name: 'Asha R.' }],
    ['the e-mail address', { email: 'asha@example.org' }],
    ['the phone number', { phone: '+919876543211' }],
  ])('differs when %s differs', (_label, change) => {
    expect(canonicalRequestText({ ...base, ...change })).not.toBe(canonicalRequestText(base));
  });

  it('cannot be made to collide by moving text between fields', () => {
    const a = canonicalRequestText({ ...base, name: 'a", "email": "b', email: 'c' });
    const b = canonicalRequestText({ ...base, name: 'a', email: 'b", "email": "c' });
    expect(a).not.toBe(b);
  });
});
