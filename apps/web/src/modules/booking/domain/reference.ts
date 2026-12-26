// The short reference a guest and the owner use to talk about a request, for example "K7M3-QX9P". It is not a
// secret and does not open anything; the manage link does that. Randomness comes in as bytes (ADR-0011), so a
// test can fix it.

/** 30 symbols: the digits 2 to 9 and the letters except I, L, O and U, which are easy to misread aloud or on paper. */
export const PUBLIC_REF_ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';

const GROUP_LENGTH = 4;
const SYMBOLS = 2 * GROUP_LENGTH;
/** The largest multiple of the alphabet size that fits in a byte; higher bytes are skipped so no symbol is likelier. */
const ACCEPT_BELOW = 240;

/** How many random bytes to offer: 8 symbols are needed and about 1 byte in 16 is skipped. */
export const PUBLIC_REF_BYTES = 32;

/** Eight symbols in two groups of four, or null if the bytes ran out (about never with PUBLIC_REF_BYTES). */
export function publicRefFromBytes(bytes: Uint8Array): string | null {
  let symbols = '';
  for (const byte of bytes) {
    if (byte >= ACCEPT_BELOW) continue;
    symbols += PUBLIC_REF_ALPHABET.charAt(byte % PUBLIC_REF_ALPHABET.length);
    if (symbols.length === SYMBOLS)
      return `${symbols.slice(0, GROUP_LENGTH)}-${symbols.slice(GROUP_LENGTH)}`;
  }
  return null;
}
