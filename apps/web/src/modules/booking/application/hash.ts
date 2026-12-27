import { createHash } from 'node:crypto';

/** SHA-256 of the UTF-8 text, in lower-case hex (64 characters). */
export const sha256Hex = (text: string): string =>
  createHash('sha256').update(text, 'utf8').digest('hex');
