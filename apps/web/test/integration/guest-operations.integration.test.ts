import { randomUUID } from 'node:crypto';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  handleOpenManageLink,
  handleSubmitRequest,
  RATE_LIMIT_RULES,
  type GuestDeps,
  type GuestOutcome,
  type SubmitData,
} from '@/modules/booking';
import { NOW, THU_10, WED_10, WED_11, resetBookingFixtures } from './support/booking-fixtures';

// The request-facing handlers: a rate-limit token is spent first (api-endpoints.md: submit per IP and per
// contact, the manage link per IP and per token), then the use case runs, and the result carries codes only.

let db: TestDatabase;
let prisma: PrismaClient;

let draws = 0;
const bytes = (size: number): Uint8Array => {
  draws += 1;
  return Uint8Array.from({ length: size }, (_v, i) => (draws * 7 + i * 13 + ((i * i) % 17)) % 200);
};
const deps = (over: Partial<GuestDeps> = {}): GuestDeps => ({
  db: prisma,
  now: () => NOW,
  randomBytes: bytes,
  replyWindowHours: 24,
  ...over,
});
const form = (over: Record<string, unknown> = {}) => ({
  idempotencyKey: `form-${randomUUID()}`,
  serviceSlugs: ['svc-a'],
  preferredStarts: [WED_10],
  name: 'Asha Rao',
  email: `guest-${randomUUID()}@example.test`,
  phone: '98765 43210',
  ...over,
});
const ip = (n: number) => ({ ip: `203.0.113.${n}` });

function data(outcome: GuestOutcome<SubmitData>): SubmitData {
  if (!outcome.ok) throw new Error(`expected success, got ${JSON.stringify(outcome)}`);
  return outcome.data;
}

beforeAll(async () => {
  db = await createTestDatabase();
  prisma = createPrismaClient({ connectionString: db.url });
});
afterAll(async () => {
  await prisma?.$disconnect();
  await db?.drop();
});
beforeEach(async () => {
  await resetBookingFixtures(prisma);
});

describe('handleSubmitRequest', () => {
  it('stores a request and returns it with a token for the manage link', async () => {
    const result = data(await handleSubmitRequest(form(), ip(1), deps()));
    expect(result).toMatchObject({ replayed: false, request: { status: 'REQUESTED' } });
    expect(result.manageToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('limits one address: six attempts, valid or not, then a wait', async () => {
    for (let i = 0; i < RATE_LIMIT_RULES.submitPerIp.capacity; i += 1) {
      const outcome = await handleSubmitRequest({ rubbish: i }, ip(2), deps());
      expect(outcome).toMatchObject({ ok: false, code: 'VALIDATION' });
    }
    const limited = await handleSubmitRequest(form(), ip(2), deps());
    expect(limited).toEqual({ ok: false, code: 'RATE_LIMITED', retryAfterSeconds: 600 });
    expect(await prisma.appointment.count()).toBe(0);
    // Another address is not affected, and the first one is let through again once a token has come back.
    expect((await handleSubmitRequest(form(), ip(3), deps())).ok).toBe(true);
    const later = deps({ now: () => NOW + 600_000 });
    expect((await handleSubmitRequest(form({ preferredStarts: [WED_11] }), ip(2), later)).ok).toBe(
      true,
    );
  });

  it('limits one e-mail address whatever address the requests come from, and however it is typed', async () => {
    const email = 'asha@example.test';
    for (let i = 0; i < RATE_LIMIT_RULES.submitPerContact.capacity; i += 1) {
      await handleSubmitRequest(form({ email }), ip(10 + i), deps());
    }
    const limited = await handleSubmitRequest(
      form({ email: ' ASHA@Example.test ' }),
      ip(20),
      deps(),
    );
    expect(limited).toMatchObject({ ok: false, code: 'RATE_LIMITED' });
    expect((await handleSubmitRequest(form(), ip(21), deps())).ok).toBe(true);
  });

  it('refuses as unavailable, and stores nothing, while the reply window is undecided', async () => {
    const outcome = await handleSubmitRequest(form(), ip(4), deps({ replyWindowHours: null }));
    expect(outcome).toEqual({ ok: false, code: 'UNAVAILABLE' });
    expect(await prisma.appointment.count()).toBe(0);
    expect(await prisma.customer.count()).toBe(0);
  });

  it('turns each refusal of the use case into a code', async () => {
    const email = 'ben@example.test';
    const key = `form-${randomUUID()}`;
    data(await handleSubmitRequest(form({ email, idempotencyKey: key }), ip(30), deps()));
    expect(await handleSubmitRequest(form({ email }), ip(31), deps())).toEqual({
      ok: false,
      code: 'UNPROCESSABLE',
      reason: 'request-limit-reached',
    });
    expect(
      await handleSubmitRequest(
        form({ email, idempotencyKey: key, preferredStarts: [THU_10] }),
        ip(32),
        deps(),
      ),
    ).toEqual({ ok: false, code: 'UNPROCESSABLE', reason: 'idempotency-conflict' });
    expect(await handleSubmitRequest(form({ serviceSlugs: ['nope'] }), ip(33), deps())).toEqual({
      ok: false,
      code: 'UNPROCESSABLE',
      reason: 'services-unavailable',
    });
    expect(
      await handleSubmitRequest(form({ preferredStarts: [WED_10, NOW - 1] }), ip(34), deps()),
    ).toEqual({
      ok: false,
      code: 'UNPROCESSABLE',
      reason: 'slot-unavailable',
      unavailableIndexes: [1],
    });
    expect(await handleSubmitRequest(form({ name: '' }), ip(35), deps())).toMatchObject({
      ok: false,
      code: 'VALIDATION',
      fieldErrors: [{ field: 'name' }],
    });
    await prisma.businessProfile.deleteMany();
    expect(await handleSubmitRequest(form(), ip(36), deps())).toEqual({
      ok: false,
      code: 'UNAVAILABLE',
    });
  });

  it('keeps no address, e-mail or token in the limiter table', async () => {
    const result = data(
      await handleSubmitRequest(form({ email: 'asha@example.test' }), ip(40), deps()),
    );
    await handleOpenManageLink(result.manageToken, ip(40), deps());
    const keys = (await prisma.rateLimitBucket.findMany()).map((bucket) => bucket.key).join(' ');
    expect(keys).toMatch(/submitPerIp:.*submitPerContact:|submitPerContact:.*submitPerIp:/);
    for (const raw of ['203.0.113.40', 'asha@example.test', result.manageToken ?? '?']) {
      expect(keys).not.toContain(raw);
    }
  });
});

describe('handleOpenManageLink', () => {
  async function token() {
    return (
      data(await handleSubmitRequest(form({ email: 'asha@example.test' }), ip(50), deps()))
        .manageToken ?? ''
    );
  }

  it('opens the request and says whether this was the first time', async () => {
    const link = await token();
    expect(await handleOpenManageLink(link, ip(51), deps())).toMatchObject({
      ok: true,
      data: { firstOpen: true },
    });
    expect(await handleOpenManageLink(link, ip(51), deps())).toMatchObject({
      ok: true,
      data: { firstOpen: false },
    });
  });

  it.each(['A'.repeat(43), 'short', '', undefined])(
    'gives the same answer for the bad token %j',
    async (bad) => {
      expect(await handleOpenManageLink(bad, ip(52), deps())).toEqual({
        ok: false,
        code: 'NOT_FOUND',
      });
    },
  );

  it('limits one link: ten opens, then a wait, even from new addresses', async () => {
    const link = await token();
    for (let i = 0; i < RATE_LIMIT_RULES.manageLinkPerToken.capacity; i += 1) {
      expect((await handleOpenManageLink(link, ip(60 + i), deps())).ok).toBe(true);
    }
    expect(await handleOpenManageLink(link, ip(99), deps())).toMatchObject({
      ok: false,
      code: 'RATE_LIMITED',
    });
  });

  it('limits one address, and garbage never makes a per-link bucket', async () => {
    for (let i = 0; i < RATE_LIMIT_RULES.manageLinkPerIp.capacity; i += 1) {
      expect(await handleOpenManageLink(`junk-${i}`, ip(70), deps())).toEqual({
        ok: false,
        code: 'NOT_FOUND',
      });
    }
    expect(await handleOpenManageLink('junk', ip(70), deps())).toMatchObject({
      ok: false,
      code: 'RATE_LIMITED',
    });
    expect(
      await prisma.rateLimitBucket.count({ where: { key: { startsWith: 'manageLinkPerToken:' } } }),
    ).toBe(0);
  });
});
