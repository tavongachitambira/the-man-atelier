import { randomUUID } from 'node:crypto';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  getManagedAppointment,
  submitAppointmentRequest,
  type SubmitRequestDeps,
} from '@/modules/booking';
import {
  DAY,
  HOUR,
  NOW,
  WED_10,
  WED_11,
  THU_10,
  resetBookingFixtures,
} from './support/booking-fixtures';

// FR-BKG-008, SEC-004, TC-BKG-008: opening a manage link shows the request to whoever holds the token, says
// nothing different for any token that does not work, and the first open verifies the contact (BR-BKG-005).

let db: TestDatabase;
let prisma: PrismaClient;

let random = 0;
const bytes = (size: number): Uint8Array => {
  random += 1;
  return Uint8Array.from({ length: size }, (_v, i) => (random * 7 + i * 13 + ((i * i) % 17)) % 200);
};
const submitDeps = (): SubmitRequestDeps => ({
  db: prisma,
  now: () => NOW,
  randomBytes: bytes,
  replyWindowHours: 24,
});
const open = (token: unknown, now = NOW) =>
  getManagedAppointment(token, { db: prisma, now: () => now });

async function makeRequest(over: Record<string, unknown> = {}) {
  const result = await submitAppointmentRequest(
    {
      idempotencyKey: `form-${randomUUID()}`,
      serviceSlugs: ['svc-c', 'svc-a'],
      preferredStarts: [WED_10, THU_10],
      name: 'Asha Rao',
      email: 'asha@example.test',
      phone: '98765 43210',
      ...over,
    },
    submitDeps(),
  );
  if (result.status !== 'created')
    throw new Error(`expected created, got ${JSON.stringify(result)}`);
  return result;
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

describe('opening a valid link', () => {
  it('shows the request and only what the guest needs, and verifies the contact on the first open', async () => {
    const { manageToken, request } = await makeRequest();
    const result = await open(manageToken);
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.firstOpen).toBe(true);
    expect(result.appointment).toEqual({
      publicRef: request.publicRef,
      status: 'REQUESTED',
      submittedAtMs: NOW,
      replyByMs: NOW + DAY,
      totalDurationMinutes: 90,
      estimate: { minPaise: 100_000, maxPaise: null },
      services: [
        {
          name: 'Service C (test)',
          priceType: 'CONSULTATION',
          priceMinPaise: null,
          priceMaxPaise: null,
          durationMinutes: 30,
        },
        {
          name: 'Service A (test)',
          priceType: 'FIXED',
          priceMinPaise: 100_000,
          priceMaxPaise: 100_000,
          durationMinutes: 60,
        },
      ],
      preferredStartsMs: [WED_10, THU_10],
    });
    // Nothing that identifies anyone or anything internal.
    const everything = JSON.stringify(result);
    for (const hidden of ['Asha', 'asha@example.test', '9876543210', request.id, manageToken]) {
      expect(everything).not.toContain(hidden);
    }
    const stored = await prisma.appointment.findUniqueOrThrow({
      where: { id: request.id },
      include: { manageTokens: true },
    });
    expect(stored.contactVerifiedAt?.getTime()).toBe(NOW);
    expect(stored.manageTokens[0]?.lastUsedAt?.getTime()).toBe(NOW);
  });

  it('is not the first open the second time, and keeps the time of verification', async () => {
    const { manageToken, request } = await makeRequest();
    await open(manageToken);
    const again = await open(manageToken, NOW + HOUR);
    expect(again).toMatchObject({ status: 'ok', firstOpen: false });
    const stored = await prisma.appointment.findUniqueOrThrow({
      where: { id: request.id },
      include: { manageTokens: true },
    });
    expect(stored.contactVerifiedAt?.getTime()).toBe(NOW);
    expect(stored.manageTokens[0]?.lastUsedAt?.getTime()).toBe(NOW + HOUR);
  });

  it('verifies once however many tabs open it at the same moment', async () => {
    const { manageToken } = await makeRequest();
    const results = await Promise.all(Array.from({ length: 6 }, () => open(manageToken)));
    expect(results.every((r) => r.status === 'ok')).toBe(true);
    expect(results.filter((r) => r.status === 'ok' && r.firstOpen)).toHaveLength(1);
  });

  it('still opens once the owner has decided, and shows the status', async () => {
    const { manageToken, request } = await makeRequest();
    await prisma.appointment.update({ where: { id: request.id }, data: { status: 'CANCELLED' } });
    expect(await open(manageToken)).toMatchObject({
      status: 'ok',
      appointment: { status: 'CANCELLED' },
    });
  });

  it('opens only its own request: two guests, two links', async () => {
    const a = await makeRequest();
    const b = await makeRequest({ email: 'ben@example.test', name: 'Ben' });
    const seenByA = await open(a.manageToken);
    const seenByB = await open(b.manageToken);
    expect(seenByA).toMatchObject({
      status: 'ok',
      appointment: { publicRef: a.request.publicRef },
    });
    expect(seenByB).toMatchObject({
      status: 'ok',
      appointment: { publicRef: b.request.publicRef },
    });
    expect(a.request.publicRef).not.toBe(b.request.publicRef);
  });

  it('works with the token a repeated submission was given', async () => {
    const key = `form-${randomUUID()}`;
    const first = await makeRequest({ idempotencyKey: key });
    const again = await submitAppointmentRequest(
      {
        idempotencyKey: key,
        serviceSlugs: ['svc-c', 'svc-a'],
        preferredStarts: [WED_10, THU_10],
        name: 'Asha Rao',
        email: 'asha@example.test',
        phone: '98765 43210',
      },
      submitDeps(),
    );
    if (again.status !== 'replayed' || again.manageToken === null)
      throw new Error('expected a replay with a token');
    expect(await open(again.manageToken)).toMatchObject({
      status: 'ok',
      appointment: { publicRef: first.request.publicRef },
    });
  });
});

describe('a link that does not work', () => {
  const NOT_FOUND = { status: 'not-found' };

  it.each([
    ['an unknown token of the right shape', () => 'A'.repeat(43)],
    ['an empty string', () => ''],
    ['a token that is too short', () => 'abc'],
    ['a token that is too long', () => 'A'.repeat(44)],
    ['a token with a space', () => `${'A'.repeat(42)} `],
    ['undefined', () => undefined],
    ['null', () => null],
    ['a number', () => 42],
    ['an object', () => ({ token: 'A'.repeat(43) })],
  ])(
    'answers %s exactly as it answers every other bad link, and changes nothing',
    async (_label, token) => {
      const { request } = await makeRequest();
      expect(await open(token())).toEqual(NOT_FOUND);
      const stored = await prisma.appointment.findUniqueOrThrow({
        where: { id: request.id },
        include: { manageTokens: true },
      });
      expect(stored.contactVerifiedAt).toBeNull();
      expect(stored.manageTokens[0]?.lastUsedAt).toBeNull();
    },
  );

  it('answers an expired link, and a revoked one, the same way and changes nothing', async () => {
    const { manageToken, request } = await makeRequest();
    const [token] = await prisma.manageToken.findMany({ where: { appointmentId: request.id } });
    if (!token) throw new Error('no token stored');
    const expired = await open(manageToken, token.expiresAt.getTime() + 1);
    expect(expired).toEqual(NOT_FOUND);
    expect(await open(manageToken, token.expiresAt.getTime())).toEqual(NOT_FOUND); // the instant it expires
    await prisma.manageToken.update({
      where: { id: token.id },
      data: { revokedAt: new Date(NOW) },
    });
    expect(await open(manageToken)).toEqual(NOT_FOUND);
    const stored = await prisma.appointment.findUniqueOrThrow({ where: { id: request.id } });
    expect(stored.contactVerifiedAt).toBeNull();
  });

  it('still opens one second before it expires', async () => {
    const { manageToken, request } = await makeRequest();
    const [token] = await prisma.manageToken.findMany({ where: { appointmentId: request.id } });
    expect(await open(manageToken, (token?.expiresAt.getTime() ?? 0) - 1000)).toMatchObject({
      status: 'ok',
    });
  });
});

describe('verification and the open-request cap (BR-BKG-005), end to end', () => {
  it('lets a second request through once the first link has been opened, and refuses a third', async () => {
    const first = await makeRequest();
    const blocked = await submitAppointmentRequest(
      {
        idempotencyKey: `form-${randomUUID()}`,
        serviceSlugs: ['svc-a'],
        preferredStarts: [WED_11],
        name: 'Asha Rao',
        email: 'asha@example.test',
        phone: '98765 43210',
      },
      submitDeps(),
    );
    expect(blocked).toEqual({ status: 'request-limit-reached' });
    await open(first.manageToken);
    await makeRequest({ serviceSlugs: ['svc-a'], preferredStarts: [WED_11] });
    const third = await submitAppointmentRequest(
      {
        idempotencyKey: `form-${randomUUID()}`,
        serviceSlugs: ['svc-a'],
        preferredStarts: [THU_10],
        name: 'Asha Rao',
        email: 'asha@example.test',
        phone: '98765 43210',
      },
      submitDeps(),
    );
    expect(third).toEqual({ status: 'request-limit-reached' });
  });
});
