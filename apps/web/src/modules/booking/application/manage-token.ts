import { randomBytes } from 'node:crypto';
import { MANAGE_TOKEN_BYTES, manageTokenFromBytes } from '../domain/token';
import { sha256Hex } from './hash';

/** Cryptographically secure random bytes; tests pass a fixed source instead. */
export type RandomBytes = (size: number) => Uint8Array;

export const systemRandomBytes: RandomBytes = (size) => randomBytes(size);

/** SHA-256 in lower-case hex: what the database stores in place of a token (64 characters, by CHECK). */
export const hashManageToken = (token: string): string => sha256Hex(token);

/** A new token and its hash. The token goes to the guest and is never stored; only the hash is. */
export function mintManageToken(random: RandomBytes): {
  readonly token: string;
  readonly tokenHash: string;
} {
  const token = manageTokenFromBytes(random(MANAGE_TOKEN_BYTES));
  return { token, tokenHash: hashManageToken(token) };
}
