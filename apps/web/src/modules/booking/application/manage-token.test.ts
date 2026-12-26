import { describe, expect, it } from 'vitest';
import { hashManageToken, mintManageToken, systemRandomBytes } from './manage-token';

describe('hashManageToken', () => {
  it('is SHA-256 in lower-case hex (the FIPS 180 vector for "abc")', () => {
    expect(hashManageToken('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('always fits the database CHECK: 64 lower-case hex characters', () => {
    for (const token of ['', 'x', 'A'.repeat(43), 'é'.repeat(20)]) {
      expect(hashManageToken(token)).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});

describe('mintManageToken', () => {
  it('encodes the bytes it is given and hashes the encoded token, not the bytes', () => {
    const bytes = Uint8Array.from({ length: 32 }, (_v, i) => i);
    const { token, tokenHash } = mintManageToken(() => bytes);
    expect(token).toBe('AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8');
    expect(tokenHash).toBe(hashManageToken(token));
    expect(tokenHash).not.toContain(token);
  });

  it('asks for exactly 32 bytes', () => {
    const sizes: number[] = [];
    mintManageToken((size) => {
      sizes.push(size);
      return Uint8Array.from({ length: size }, (_v, i) => i + 1);
    });
    expect(sizes).toEqual([32]);
  });

  it('makes a different token every time with the system source', () => {
    const seen = new Set(
      Array.from({ length: 50 }, () => mintManageToken(systemRandomBytes).token),
    );
    expect(seen.size).toBe(50);
  });
});
