import type { RateLimitRule } from '@/modules/platform';
import { sha256Hex } from './hash';

// The limits on the public booking operations (api-endpoints.md: submit per IP and per contact; the manage
// link per token and per IP). The numbers are engineering defaults, not business facts: one stylist's real
// traffic is a handful of requests a day, so these only stop scripts. Revisit with real traffic (TD-25).

export const RATE_LIMIT_RULES = {
  /** Six at once, then one every ten minutes. */
  submitPerIp: { capacity: 6, refillPerSecond: 1 / 600 },
  /** Three at once, then one every twenty minutes. */
  submitPerContact: { capacity: 3, refillPerSecond: 1 / 1200 },
  /** Thirty at once, then three a minute. */
  manageLinkPerIp: { capacity: 30, refillPerSecond: 1 / 20 },
  /** Ten at once, then one a minute. */
  manageLinkPerToken: { capacity: 10, refillPerSecond: 1 / 60 },
} as const satisfies Record<string, RateLimitRule>;

export type RateLimitName = keyof typeof RATE_LIMIT_RULES;

/**
 * The bucket name for a rule and a subject (an address, an e-mail, a token). The subject is hashed, so the
 * table never holds an address, an e-mail or a token; this is pseudonymisation, not anonymisation (an IPv4
 * address can be recovered by trying them all), which is why old buckets are deleted.
 */
export const rateLimitKey = (rule: RateLimitName, subject: string): string =>
  `${rule}:${sha256Hex(subject).slice(0, 32)}`;
