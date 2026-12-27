import { canonicalRequestText, type RequestFingerprintInput } from '../domain/fingerprint';
import { sha256Hex } from './hash';

/** The fingerprint stored with a request: SHA-256 of its canonical text (64 lower-case hex characters). */
export const hashRequest = (request: RequestFingerprintInput): string =>
  sha256Hex(canonicalRequestText(request));
