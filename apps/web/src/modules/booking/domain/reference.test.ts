import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { PUBLIC_REF_ALPHABET, PUBLIC_REF_BYTES, publicRefFromBytes } from './reference';

describe('publicRefFromBytes', () => {
  it('has 30 distinct symbols and none of the easily misread ones', () => {
    expect(PUBLIC_REF_ALPHABET).toHaveLength(30);
    expect(new Set(PUBLIC_REF_ALPHABET).size).toBe(30);
    for (const ambiguous of 'ILOU01') expect(PUBLIC_REF_ALPHABET).not.toContain(ambiguous);
  });

  it('maps bytes to symbols in order and groups them 4-4', () => {
    // 0 -> A, 1 -> B, ... 29 -> 9
    expect(publicRefFromBytes(Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]))).toBe('ABCD-EFGH');
    expect(publicRefFromBytes(Uint8Array.from([22, 23, 24, 25, 26, 27, 28, 29]))).toBe('2345-6789');
  });

  it('skips bytes from 240 up, so every symbol is equally likely, and wraps below that', () => {
    // 30 wraps to the first symbol again; 240, 250 and 255 are skipped.
    expect(
      publicRefFromBytes(Uint8Array.from([240, 30, 250, 31, 255, 32, 33, 34, 35, 36, 37])),
    ).toBe('ABCD-EFGH');
  });

  it('is null when the bytes run out before eight symbols', () => {
    expect(publicRefFromBytes(new Uint8Array(0))).toBeNull();
    expect(publicRefFromBytes(Uint8Array.from([1, 2, 3, 4, 5, 6, 7]))).toBeNull();
    expect(publicRefFromBytes(new Uint8Array(PUBLIC_REF_BYTES).fill(255))).toBeNull();
  });

  it('always has the database format and only alphabet symbols, and ignores bytes after the eighth symbol', () => {
    fc.assert(
      fc.property(
        fc.uint8Array({ minLength: PUBLIC_REF_BYTES, maxLength: PUBLIC_REF_BYTES }),
        (bytes) => {
          const ref = publicRefFromBytes(bytes);
          if (ref === null) return; // legal for adversarial bytes; covered above
          expect(ref).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
          expect(ref).toMatch(/^[A-Za-z0-9-]{4,32}$/); // the CHECK constraint
          for (const symbol of ref.replace('-', '')) expect(PUBLIC_REF_ALPHABET).toContain(symbol);
          expect(publicRefFromBytes(Uint8Array.from([...bytes, 7, 7, 7]))).toBe(ref);
        },
      ),
    );
  });

  it('is found in 32 bytes of anything that is not almost all skipped', () => {
    fc.assert(
      fc.property(
        fc.uint8Array({ minLength: PUBLIC_REF_BYTES, maxLength: PUBLIC_REF_BYTES, max: 239 }),
        (bytes) => {
          expect(publicRefFromBytes(bytes)).not.toBeNull();
        },
      ),
    );
  });
});
