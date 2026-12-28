import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Is this call from the scheduler? It sends "Authorization: Bearer <CRON_SECRET>". Comparing digests in
 * constant time leaks neither the secret nor its length.
 */
export function isAuthorisedJobCall(authorization: string | null, secret: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest();
  return timingSafeEqual(digest(authorization ?? ''), digest(`Bearer ${secret}`));
}
