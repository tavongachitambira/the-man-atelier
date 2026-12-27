import 'server-only';
import type { DbClient } from './database';

// Token-bucket rate limiting kept in PostgreSQL (database-schema.md, rate_limit_bucket; FR-BKG-007), so it
// works across server instances without another service. A bucket holds up to `capacity` tokens and gets
// `refillPerSecond` back per second; an operation spends `cost` tokens and is refused when it cannot.

export interface RateLimitRule {
  readonly capacity: number;
  readonly refillPerSecond: number;
}

export type RateLimitDecision =
  | { readonly allowed: true; readonly remaining: number }
  | { readonly allowed: false; readonly retryAfterSeconds: number };

/**
 * Spends tokens from the bucket named `key` (created full on first use). Each call is two atomic statements:
 * make sure the bucket exists, then one UPDATE that refills, checks and spends under the row lock, so
 * concurrent callers cannot spend the same token twice. A refusal spends nothing. Call it with the pooled
 * client, not inside a business transaction: the spent token must survive a rollback.
 */
export async function consumeRateLimit(
  db: DbClient,
  rule: RateLimitRule,
  key: string,
  nowMs: number,
  cost = 1,
): Promise<RateLimitDecision> {
  if (!(rule.capacity >= cost && cost > 0 && rule.refillPerSecond > 0)) {
    throw new RangeError(
      'A rate limit needs a positive refill rate, and a capacity of at least the cost',
    );
  }
  const at = new Date(nowMs);
  const { capacity, refillPerSecond } = rule;
  await db.$executeRaw`
    INSERT INTO rate_limit_bucket (key, tokens, refilled_at)
    VALUES (${key}, ${capacity}::float8, ${at}::timestamptz)
    ON CONFLICT (key) DO NOTHING`;
  const spent = await db.$queryRaw<{ tokens: number }[]>`
    UPDATE rate_limit_bucket SET
      tokens = LEAST(${capacity}::float8, tokens + GREATEST(0, EXTRACT(EPOCH FROM (${at}::timestamptz - refilled_at))) * ${refillPerSecond}::float8) - ${cost}::float8,
      refilled_at = ${at}::timestamptz
    WHERE key = ${key}
      AND LEAST(${capacity}::float8, tokens + GREATEST(0, EXTRACT(EPOCH FROM (${at}::timestamptz - refilled_at))) * ${refillPerSecond}::float8) >= ${cost}::float8
    RETURNING tokens`;
  const left = spent[0];
  if (left) return { allowed: true, remaining: Math.floor(left.tokens) };

  const [bucket] = await db.$queryRaw<{ tokens: number; refilled_at: Date }[]>`
    SELECT tokens, refilled_at FROM rate_limit_bucket WHERE key = ${key}`;
  const elapsedSeconds = bucket ? Math.max(0, (nowMs - bucket.refilled_at.getTime()) / 1000) : 0;
  const available = Math.min(capacity, (bucket?.tokens ?? 0) + elapsedSeconds * refillPerSecond);
  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((cost - available) / refillPerSecond)),
  };
}
