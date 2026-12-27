import { randomUUID } from 'node:crypto';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { consumeRateLimit } from '@/modules/platform';

// Token-bucket limiter on real PostgreSQL (FR-BKG-007, database-schema.md rate_limit_bucket).

let db: TestDatabase;
let prisma: PrismaClient;

const T0 = Date.UTC(2027, 0, 1, 12, 0, 0);
/** Three at once, then one every two seconds. */
const RULE = { capacity: 3, refillPerSecond: 0.5 };
const newKey = () => `test:${randomUUID()}`;

beforeAll(async () => {
  db = await createTestDatabase();
  prisma = createPrismaClient({ connectionString: db.url });
});

afterAll(async () => {
  await prisma?.$disconnect();
  await db?.drop();
});

describe('consumeRateLimit', () => {
  it('lets a new bucket spend its capacity, counts down, and then refuses', async () => {
    const key = newKey();
    expect(await consumeRateLimit(prisma, RULE, key, T0)).toEqual({ allowed: true, remaining: 2 });
    expect(await consumeRateLimit(prisma, RULE, key, T0)).toEqual({ allowed: true, remaining: 1 });
    expect(await consumeRateLimit(prisma, RULE, key, T0)).toEqual({ allowed: true, remaining: 0 });
    expect(await consumeRateLimit(prisma, RULE, key, T0)).toEqual({
      allowed: false,
      retryAfterSeconds: 2,
    });
  });

  it('says how long to wait, and allows exactly then; waiting less is still a refusal', async () => {
    const key = newKey();
    for (let i = 0; i < 3; i += 1) await consumeRateLimit(prisma, RULE, key, T0);
    expect(await consumeRateLimit(prisma, RULE, key, T0 + 1000)).toEqual({
      allowed: false,
      retryAfterSeconds: 1,
    });
    expect(await consumeRateLimit(prisma, RULE, key, T0 + 1999)).toMatchObject({ allowed: false });
    expect(await consumeRateLimit(prisma, RULE, key, T0 + 2000)).toEqual({
      allowed: true,
      remaining: 0,
    });
  });

  it('spends nothing on a refusal, so asking again and again does not push the wait out', async () => {
    const key = newKey();
    for (let i = 0; i < 3; i += 1) await consumeRateLimit(prisma, RULE, key, T0);
    for (let i = 0; i < 10; i += 1)
      expect(await consumeRateLimit(prisma, RULE, key, T0 + 500)).toMatchObject({ allowed: false });
    expect(await consumeRateLimit(prisma, RULE, key, T0 + 2000)).toMatchObject({ allowed: true });
  });

  it('refills with time but never beyond the capacity', async () => {
    const key = newKey();
    for (let i = 0; i < 3; i += 1) await consumeRateLimit(prisma, RULE, key, T0);
    const later = T0 + 365 * 24 * 3600 * 1000;
    expect(await consumeRateLimit(prisma, RULE, key, later)).toEqual({
      allowed: true,
      remaining: 2,
    });
    expect(await consumeRateLimit(prisma, RULE, key, later)).toEqual({
      allowed: true,
      remaining: 1,
    });
    expect(await consumeRateLimit(prisma, RULE, key, later)).toEqual({
      allowed: true,
      remaining: 0,
    });
    expect(await consumeRateLimit(prisma, RULE, key, later)).toMatchObject({ allowed: false });
  });

  it('refills in fractions: half a token is not enough, a whole one is', async () => {
    const key = newKey();
    for (let i = 0; i < 3; i += 1) await consumeRateLimit(prisma, RULE, key, T0);
    expect(await consumeRateLimit(prisma, RULE, key, T0 + 1000)).toMatchObject({ allowed: false });
    expect(await consumeRateLimit(prisma, RULE, key, T0 + 2500)).toMatchObject({ allowed: true });
  });

  it('keeps keys apart', async () => {
    const a = newKey();
    const b = newKey();
    for (let i = 0; i < 3; i += 1) await consumeRateLimit(prisma, RULE, a, T0);
    expect(await consumeRateLimit(prisma, RULE, a, T0)).toMatchObject({ allowed: false });
    expect(await consumeRateLimit(prisma, RULE, b, T0)).toEqual({ allowed: true, remaining: 2 });
  });

  it('charges the cost: two tokens at a time from a bucket of three', async () => {
    const key = newKey();
    expect(await consumeRateLimit(prisma, RULE, key, T0, 2)).toEqual({
      allowed: true,
      remaining: 1,
    });
    expect(await consumeRateLimit(prisma, RULE, key, T0, 2)).toEqual({
      allowed: false,
      retryAfterSeconds: 2,
    });
    expect(await consumeRateLimit(prisma, RULE, key, T0, 1)).toEqual({
      allowed: true,
      remaining: 0,
    });
  });

  it('does not let a clock that moved backwards hand out tokens', async () => {
    const key = newKey();
    for (let i = 0; i < 3; i += 1) await consumeRateLimit(prisma, RULE, key, T0 + 100_000);
    expect(await consumeRateLimit(prisma, RULE, key, T0)).toMatchObject({ allowed: false });
  });

  it('never lets simultaneous callers spend the same token', async () => {
    const key = newKey();
    const slow = { capacity: 5, refillPerSecond: 1e-9 };
    const decisions = await Promise.all(
      Array.from({ length: 25 }, () => consumeRateLimit(prisma, slow, key, T0)),
    );
    expect(decisions.filter((d) => d.allowed)).toHaveLength(5);
    expect(decisions.filter((d) => !d.allowed)).toHaveLength(20);
    const [bucket] = await prisma.rateLimitBucket.findMany({ where: { key } });
    expect(bucket?.tokens).toBeGreaterThanOrEqual(0);
    expect(bucket?.tokens).toBeLessThan(1);
  });

  it('stores one small row per key', async () => {
    const key = newKey();
    await consumeRateLimit(prisma, RULE, key, T0);
    await consumeRateLimit(prisma, RULE, key, T0);
    expect(await prisma.rateLimitBucket.count({ where: { key } })).toBe(1);
  });

  it.each([
    ['no refill', { capacity: 3, refillPerSecond: 0 }, 1],
    ['a negative refill', { capacity: 3, refillPerSecond: -1 }, 1],
    ['no capacity', { capacity: 0, refillPerSecond: 1 }, 1],
    ['a cost above the capacity', { capacity: 3, refillPerSecond: 1 }, 4],
    ['a zero cost', { capacity: 3, refillPerSecond: 1 }, 0],
  ])('refuses a rule it cannot honour: %s', async (_label, rule, cost) => {
    await expect(consumeRateLimit(prisma, rule, newKey(), T0, cost)).rejects.toThrow(RangeError);
  });
});
