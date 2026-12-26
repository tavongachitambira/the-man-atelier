import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  encodeBase64Url,
  looksLikeManageToken,
  MANAGE_TOKEN_BYTES,
  manageTokenFromBytes,
} from './token';

const ascii = (text: string): Uint8Array => Uint8Array.from(text, (char) => char.charCodeAt(0));

describe('encodeBase64Url', () => {
  it.each([
    ['', ''],
    ['f', 'Zg'],
    ['fo', 'Zm8'],
    ['foo', 'Zm9v'],
    ['foob', 'Zm9vYg'],
    ['fooba', 'Zm9vYmE'],
    ['foobar', 'Zm9vYmFy'],
  ])('encodes the RFC 4648 vector %j as %j, without padding', (text, expected) => {
    expect(encodeBase64Url(ascii(text))).toBe(expected);
  });

  it('uses - and _ where standard base64 uses + and /', () => {
    expect(encodeBase64Url(Uint8Array.from([0xfb, 0xff, 0xbf]))).toBe('-_-_');
  });

  it('agrees with the platform encoder for any bytes', () => {
    fc.assert(
      fc.property(fc.uint8Array({ maxLength: 70 }), (bytes) => {
        const standard = btoa(String.fromCharCode(...bytes));
        expect(encodeBase64Url(bytes)).toBe(
          standard.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
        );
      }),
    );
  });
});

describe('manageTokenFromBytes', () => {
  it('makes a 43-character url-safe token from 32 bytes that looks like one', () => {
    fc.assert(
      fc.property(
        fc.uint8Array({ minLength: MANAGE_TOKEN_BYTES, maxLength: MANAGE_TOKEN_BYTES }),
        (bytes) => {
          fc.pre(new Set(bytes).size > 1);
          const token = manageTokenFromBytes(bytes);
          expect(token).toHaveLength(43);
          expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
          expect(looksLikeManageToken(token)).toBe(true);
        },
      ),
    );
  });

  it('turns different bytes into different tokens', () => {
    const a = Uint8Array.from({ length: 32 }, (_v, i) => i);
    const b = Uint8Array.from({ length: 32 }, (_v, i) => (i === 31 ? 99 : i));
    expect(manageTokenFromBytes(a)).not.toBe(manageTokenFromBytes(b));
  });

  it.each([0, 16, 31, 33, 64])('refuses %i bytes', (length) => {
    expect(() => manageTokenFromBytes(Uint8Array.from({ length }, (_v, i) => i + 1))).toThrow(
      RangeError,
    );
  });

  it.each([0, 7, 255])(
    'refuses 32 identical bytes (%i), the mark of a broken random source',
    (value) => {
      expect(() => manageTokenFromBytes(new Uint8Array(32).fill(value))).toThrow('constant');
    },
  );
});

describe('looksLikeManageToken', () => {
  it.each(['A'.repeat(43), 'a-_0'.repeat(10) + 'abc'])('accepts %s', (value) => {
    expect(looksLikeManageToken(value)).toBe(true);
  });

  it.each([
    ['empty', ''],
    ['42 characters', 'A'.repeat(42)],
    ['44 characters', 'A'.repeat(44)],
    ['a space', `${'A'.repeat(42)} `],
    ['padding', `${'A'.repeat(42)}=`],
    ['a slash', `${'A'.repeat(42)}/`],
    ['a newline at the end', `${'A'.repeat(43)}\n`],
  ])('refuses %s', (_label, value) => {
    expect(looksLikeManageToken(value)).toBe(false);
  });
});
