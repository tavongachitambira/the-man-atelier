// The capability token in a manage link (SEC-004: at least 128 random bits, stored hashed, uniform failure).
// Only the encoding and the shape live here. Randomness comes in as bytes and hashing is done by the
// application layer, because domain code reads no randomness and uses no Node built-in (ADR-0011).

/** 256 random bits: above the 128-bit floor, and still only 43 characters in a link. */
export const MANAGE_TOKEN_BYTES = 32;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** Base64url without padding (RFC 4648 section 5). */
export function encodeBase64Url(bytes: Uint8Array): string {
  let encoded = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = ((bytes[i] ?? 0) << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    encoded += ALPHABET.charAt((n >> 18) & 63) + ALPHABET.charAt((n >> 12) & 63);
    if (i + 1 < bytes.length) encoded += ALPHABET.charAt((n >> 6) & 63);
    if (i + 2 < bytes.length) encoded += ALPHABET.charAt(n & 63);
  }
  return encoded;
}

/**
 * A token from exactly MANAGE_TOKEN_BYTES random bytes. A source that returns one byte value 32 times is
 * broken (a real one does so with probability 2^-248), and a guessable credential is worse than an error.
 */
export function manageTokenFromBytes(bytes: Uint8Array): string {
  if (bytes.length !== MANAGE_TOKEN_BYTES) {
    throw new RangeError(`A manage token needs exactly ${MANAGE_TOKEN_BYTES} random bytes`);
  }
  const first = bytes[0];
  if (bytes.every((byte) => byte === first))
    throw new Error('The random source returned a constant');
  return encodeBase64Url(bytes);
}

export const MANAGE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/** Cheap shape check so garbage is turned away before any lookup. */
export const looksLikeManageToken = (value: string): boolean => MANAGE_TOKEN_PATTERN.test(value);
