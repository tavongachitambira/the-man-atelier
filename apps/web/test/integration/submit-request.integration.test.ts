import { createHash, randomUUID } from 'node:crypto';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  REQUEST_ACKNOWLEDGEMENT_EVENT,
  submitAppointmentRequest,
  type SubmitRequestDeps,
  type SubmitRequestResult,
} from '@/modules/booking';

// TC-BKG-001 (a valid request is stored as REQUESTED with its reply deadline and queues the acknowledgement),
// TC-BKG-005 (the open-request cap), TC-NTF-001 (an effect is queued once), and the guards around them: a
// request never touches the calendar (BR-BKG-001), only a currently offered time can be asked for (BR-BKG-003),
// a repeated form is not a second request, and no token is ever stored. Real PostgreSQL, the module's public
// API, a fixed clock. Every value is a made-up fixture, not a business fact (Q-010 to Q-020 are unanswered).

let db: TestDatabase;
let prisma: PrismaClient;
let staffId: string;

/** Tuesday 2026-12-15, 10:00 in India. */
const NOW = Date.UTC(2026, 11, 15, 4, 30);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const ist = (date: string, hhmm: string): number => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return Date.parse(`${date}T00:00:00Z`) + (h * 60 + m - 330) * 60_000;
};
const WED_10 = ist('2026-12-16', '10:00');
const WED_11 = ist('2026-12-16', '11:00');
const WED_14 = ist('2026-12-16', '14:00');
const WED_1430 = ist('2026-12-16', '14:30');
const THU_10 = ist('2026-12-17', '10:00');
const THU_14 = ist('2026-12-17', '14:00');
const sha256 = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex');

/** The same sequence every run, a different value on every call, never constant, never above 199. */
function sequentialBytes(): (size: number) => Uint8Array {
  let call = 0;
  return (size) => {
    call += 1;
    return Uint8Array.from({ length: size }, (_v, i) => (call * 7 + i * 13 + ((i * i) % 17)) % 200);
  };
}

/** Hands out the given byte arrays in order and fails if asked for more: it also proves how many draws happened. */
function queuedBytes(...queue: Uint8Array[]) {
  const remaining = [...queue];
  const next = (size: number): Uint8Array => {
    const bytes = remaining.shift();
    if (!bytes) throw new Error('The test random source ran out');
    expect(bytes).toHaveLength(size);
    return bytes;
  };
  return { next, left: () => remaining.length };
}
const filler = (seed: number): Uint8Array =>
  Uint8Array.from({ length: 32 }, (_v, i) => (seed * 11 + i * 5) % 200);

/** One source for the whole file, as the real one is: concurrent submissions must not draw the same bytes. */
const sharedRandom = sequentialBytes();

const deps = (over: Partial<SubmitRequestDeps> = {}): SubmitRequestDeps => ({
  db: prisma,
  now: () => NOW,
  randomBytes: sharedRandom,
  replyWindowHours: 24,
  ...over,
});

const form = (over: Record<string, unknown> = {}) => ({
  idempotencyKey: `form-${randomUUID()}`,
  serviceSlugs: ['svc-a'],
  preferredStarts: [WED_10],
  name: 'Asha Rao',
  email: 'asha@example.test',
  phone: '98765 43210',
  ...over,
});

const submit = (over: Record<string, unknown> = {}, d: Partial<SubmitRequestDeps> = {}) =>
  submitAppointmentRequest(form(over), deps(d));

function created(result: SubmitRequestResult) {
  if (result.status !== 'created')
    throw new Error(`expected created, got ${JSON.stringify(result)}`);
  return result;
}

const counts = async () => ({
  customers: await prisma.customer.count(),
  appointments: await prisma.appointment.count(),
  services: await prisma.appointmentService.count(),
  preferences: await prisma.appointmentPreference.count(),
  tokens: await prisma.manageToken.count(),
  outbox: await prisma.outboxEvent.count(),
  entries: await prisma.scheduleEntry.count(),
});
const NOTHING = {
  customers: 0,
  appointments: 0,
  services: 0,
  preferences: 0,
  tokens: 0,
  outbox: 0,
  entries: 0,
};

const timeOfDay = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);

beforeAll(async () => {
  db = await createTestDatabase();
  prisma = createPrismaClient({ connectionString: db.url });
});

afterAll(async () => {
  await prisma?.$disconnect();
  await db?.drop();
});

beforeEach(async () => {
  // Children before parents (foreign keys are RESTRICT, except the appointment's own rows).
  await prisma.scheduleEntry.deleteMany();
  await prisma.outboxEvent.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.availabilityException.deleteMany();
  await prisma.availabilityRule.deleteMany();
  await prisma.service.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.businessProfile.deleteMany();
  await prisma.staff.deleteMany();
  staffId = (await prisma.staff.create({ data: { displayName: 'Stylist (test)' } })).id;
  await prisma.businessProfile.create({
    data: {
      id: 1,
      minNoticeMinutes: 120,
      bookingHorizonDays: 14,
      slotGranularityMinutes: 30,
      dailyCap: null,
    },
  });
  await prisma.availabilityRule.createMany({
    data: [2, 3, 4, 5, 6].flatMap((weekday) => [
      { staffId, weekday, startLocal: timeOfDay('10:00'), endLocal: timeOfDay('13:00') },
      { staffId, weekday, startLocal: timeOfDay('14:00'), endLocal: timeOfDay('18:00') },
    ]),
  });
  const category = await prisma.serviceCategory.create({
    data: { slug: 'cat-a', name: 'Category A (test)' },
  });
  const base = { categoryId: category.id, summary: 'Summary (test)' };
  await prisma.service.createMany({
    data: [
      {
        ...base,
        slug: 'svc-a',
        name: 'Service A (test)',
        priceType: 'FIXED',
        priceMinPaise: 100_000,
        priceMaxPaise: 100_000,
        durationMinutes: 60,
        bufferMinutes: 0,
        sortOrder: 10,
      },
      {
        ...base,
        slug: 'svc-b',
        name: 'Service B (test)',
        priceType: 'FROM',
        priceMinPaise: 150_000,
        durationMinutes: 90,
        bufferMinutes: 15,
        sortOrder: 20,
      },
      {
        ...base,
        slug: 'svc-c',
        name: 'Service C (test)',
        priceType: 'CONSULTATION',
        durationMinutes: 30,
        bufferMinutes: 0,
        sortOrder: 30,
      },
      {
        ...base,
        slug: 'svc-d',
        name: 'Service D (test)',
        priceType: 'RANGE',
        priceMinPaise: 20_000,
        priceMaxPaise: 30_000,
        durationMinutes: 45,
        bufferMinutes: 15,
        sortOrder: 40,
      },
    ],
  });
});

describe('a valid request', () => {
  it('is stored as REQUESTED with its service line, time, token hash and acknowledgement, and the calendar is untouched', async () => {
    const result = created(await submit());
    expect(result.request).toMatchObject({
      status: 'REQUESTED',
      replyByMs: NOW + DAY,
      totalDurationMinutes: 60,
      estimate: { minPaise: 100_000, maxPaise: 100_000 },
      preferredStartsMs: [WED_10],
    });
    expect(result.request.publicRef).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(result.manageToken).toMatch(/^[A-Za-z0-9_-]{43}$/);

    const stored = await prisma.appointment.findUniqueOrThrow({
      where: { id: result.request.id },
      include: {
        customer: true,
        services: true,
        preferences: true,
        manageTokens: true,
        scheduleEntry: true,
      },
    });
    expect(stored).toMatchObject({
      publicRef: result.request.publicRef,
      status: 'REQUESTED',
      version: 1,
      staffId,
      totalDurationMinutes: 60,
      estimateMinPaise: 100_000,
      estimateMaxPaise: 100_000,
      contactVerifiedAt: null,
      scheduleEntry: null,
    });
    expect(stored.createdAt.getTime()).toBe(NOW);
    expect(stored.replyBy.getTime()).toBe(NOW + DAY);
    expect(stored.customer).toMatchObject({
      name: 'Asha Rao',
      email: 'asha@example.test',
      phoneE164: '+919876543210',
    });
    expect(stored.services).toEqual([
      expect.objectContaining({
        position: 1,
        name: 'Service A (test)',
        priceType: 'FIXED',
        priceMinPaise: 100_000,
        priceMaxPaise: 100_000,
        durationMinutes: 60,
        bufferMinutes: 0,
      }),
    ]);
    expect(stored.preferences.map((p) => [p.rank, p.startAt.getTime()])).toEqual([[1, WED_10]]);
    expect(stored.manageTokens).toHaveLength(1);
    expect(stored.manageTokens[0]?.tokenHash).toBe(sha256(result.manageToken));
    expect(stored.manageTokens[0]?.expiresAt.getTime()).toBe(WED_10 + HOUR + 30 * DAY);

    const outbox = await prisma.outboxEvent.findMany();
    expect(outbox).toHaveLength(1);
    expect(outbox[0]).toMatchObject({
      type: REQUEST_ACKNOWLEDGEMENT_EVENT,
      aggregateId: result.request.id,
      payload: { appointmentId: result.request.id },
      status: 'PENDING',
      attempts: 0,
      dedupeKey: `ack:${result.request.id}`,
    });
    expect(outbox[0]?.nextAttemptAt.getTime()).toBe(NOW);

    expect(await counts()).toEqual({
      ...NOTHING,
      customers: 1,
      appointments: 1,
      services: 1,
      preferences: 1,
      tokens: 1,
      outbox: 1,
    });
  });

  it('never stores the raw token, and the outbox row holds identifiers only', async () => {
    const result = created(await submit());
    const everything = JSON.stringify({
      tokens: await prisma.manageToken.findMany(),
      outbox: await prisma.outboxEvent.findMany(),
      appointments: await prisma.appointment.findMany(),
      customers: await prisma.customer.findMany(),
    });
    expect(everything).not.toContain(result.manageToken);
    const [event] = await prisma.outboxEvent.findMany();
    expect(Object.keys(event?.payload as object)).toEqual(['appointmentId']);
    for (const personal of ['Asha', 'asha@example.test', '9876543210']) {
      expect(JSON.stringify(event)).not.toContain(personal);
    }
  });

  it('holds up to three services in the order chosen, with three times, a booking length with buffers, and an open-ended estimate', async () => {
    const result = created(
      await submit({
        serviceSlugs: ['svc-c', 'svc-a', 'svc-b'],
        preferredStarts: [WED_14, WED_1430, THU_14],
      }),
    );
    // 30 + 60 + (90 + 15): durations plus one buffer per service.
    expect(result.request.totalDurationMinutes).toBe(195);
    // A fixed price, a "from" price and a consultation: a minimum, no maximum.
    expect(result.request.estimate).toEqual({ minPaise: 250_000, maxPaise: null });
    const stored = await prisma.appointment.findUniqueOrThrow({
      where: { id: result.request.id },
      include: {
        services: { orderBy: { position: 'asc' } },
        preferences: { orderBy: { rank: 'asc' } },
      },
    });
    expect(stored.services.map((s) => [s.position, s.name])).toEqual([
      [1, 'Service C (test)'],
      [2, 'Service A (test)'],
      [3, 'Service B (test)'],
    ]);
    expect(stored.preferences.map((p) => [p.rank, p.startAt.getTime()])).toEqual([
      [1, WED_14],
      [2, WED_1430],
      [3, THU_14],
    ]);
  });

  it('adds up a range price into a range estimate', async () => {
    const result = created(
      await submit({ serviceSlugs: ['svc-a', 'svc-d'], preferredStarts: [WED_10] }),
    );
    expect(result.request.estimate).toEqual({ minPaise: 120_000, maxPaise: 130_000 });
    expect(result.request.totalDurationMinutes).toBe(60 + 45 + 15);
  });

  it('normalises what was typed: the e-mail in lower case, the name trimmed, the phone in E.164', async () => {
    created(
      await submit({
        name: '  Asha Rao  ',
        email: ' Asha@Example.TEST ',
        phone: '+44 20 7183 8750',
      }),
    );
    expect(
      await prisma.customer.findMany({ select: { name: true, email: true, phoneE164: true } }),
    ).toEqual([{ name: 'Asha Rao', email: 'asha@example.test', phoneE164: '+442071838750' }]);
  });
});

describe('the same form submitted again (idempotency)', () => {
  it('returns the first request and stores nothing new, but gives the browser a fresh token', async () => {
    const key = `form-${randomUUID()}`;
    const first = created(await submit({ idempotencyKey: key }));
    const again = await submit({ idempotencyKey: key });
    expect(again.status).toBe('replayed');
    if (again.status !== 'replayed') return;
    expect(again.request).toMatchObject({
      id: first.request.id,
      publicRef: first.request.publicRef,
      status: 'REQUESTED',
    });
    expect(again.manageToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(again.manageToken).not.toBe(first.manageToken);
    expect(await counts()).toMatchObject({ customers: 1, appointments: 1, outbox: 1, tokens: 2 });
    const hashes = (await prisma.manageToken.findMany()).map((t) => t.tokenHash).sort();
    expect(hashes).toEqual([sha256(first.manageToken), sha256(again.manageToken ?? '')].sort());
  });

  it('is one request however many copies arrive at the same moment', async () => {
    const key = `form-${randomUUID()}`;
    const results = await Promise.all(
      Array.from({ length: 5 }, () => submit({ idempotencyKey: key })),
    );
    expect(results.filter((r) => r.status === 'created')).toHaveLength(1);
    expect(results.filter((r) => r.status === 'replayed')).toHaveLength(4);
    expect(await counts()).toMatchObject({ customers: 1, appointments: 1, outbox: 1 });
    const ids = new Set(
      results.map((r) => (r.status === 'created' || r.status === 'replayed' ? r.request.id : '')),
    );
    expect(ids.size).toBe(1);
  });

  it('does not reuse a request for a decided one: no token for a request that is no longer waiting', async () => {
    const key = `form-${randomUUID()}`;
    const first = created(await submit({ idempotencyKey: key }));
    await prisma.appointment.update({
      where: { id: first.request.id },
      data: { status: 'CANCELLED' },
    });
    const again = await submit({ idempotencyKey: key });
    expect(again).toMatchObject({
      status: 'replayed',
      manageToken: null,
      request: { status: 'CANCELLED' },
    });
    expect(await prisma.manageToken.count()).toBe(1);
  });

  it('refuses a key that belongs to another e-mail address and reveals nothing about it', async () => {
    const key = `form-${randomUUID()}`;
    created(await submit({ idempotencyKey: key }));
    const other = await submit({ idempotencyKey: key, email: 'ben@example.test' });
    expect(other).toEqual({
      status: 'invalid',
      issues: [{ field: 'idempotencyKey', message: 'Reload the page and try again' }],
    });
    expect(await counts()).toMatchObject({ customers: 1, appointments: 1, tokens: 1 });
  });
});

describe('the open-request cap (BR-BKG-005, proposed)', () => {
  it('allows one open request to an unverified contact and refuses a second, leaving nothing behind', async () => {
    created(await submit());
    const before = await counts();
    const second = await submit({ phone: '+44 20 7183 8750', name: 'Someone Else' });
    expect(second).toEqual({ status: 'request-limit-reached' });
    expect(await counts()).toEqual(before);
    // The refused attempt did not change the stored contact details either.
    expect(await prisma.customer.findMany({ select: { name: true, phoneE164: true } })).toEqual([
      { name: 'Asha Rao', phoneE164: '+919876543210' },
    ]);
  });

  it('allows two to a verified contact (the manage link was opened) and refuses a third', async () => {
    const first = created(await submit());
    await prisma.appointment.update({
      where: { id: first.request.id },
      data: { contactVerifiedAt: new Date(NOW) },
    });
    created(await submit({ preferredStarts: [WED_11] }));
    expect(await submit({ preferredStarts: [THU_10] })).toEqual({
      status: 'request-limit-reached',
    });
    expect(await prisma.appointment.count()).toBe(2);
  });

  it('counts only requests that are still waiting', async () => {
    const first = created(await submit());
    await prisma.appointment.update({
      where: { id: first.request.id },
      data: { status: 'REJECTED' },
    });
    created(await submit({ preferredStarts: [WED_11] }));
    expect(await prisma.appointment.count()).toBe(2);
  });

  it('is counted per e-mail address', async () => {
    created(await submit());
    created(await submit({ email: 'ben@example.test' }));
    expect(await prisma.customer.count()).toBe(2);
  });

  it('holds when several requests arrive together: one is stored and the rest are refused', async () => {
    const results = await Promise.all(Array.from({ length: 4 }, () => submit()));
    expect(results.filter((r) => r.status === 'created')).toHaveLength(1);
    expect(results.filter((r) => r.status === 'request-limit-reached')).toHaveLength(3);
    expect(await counts()).toMatchObject({ customers: 1, appointments: 1, outbox: 1, tokens: 1 });
  });
});

describe('a time that is not offered (BR-BKG-003)', () => {
  it.each([
    ['a Sunday, when there are no hours', ist('2026-12-20', '10:00')],
    ['before opening', ist('2026-12-16', '09:00')],
    ['inside the lunch break', ist('2026-12-16', '13:00')],
    ['a time that does not fit before closing', ist('2026-12-16', '17:30')],
    ['off the slot grid', WED_10 + 5 * 60_000],
    ['inside the minimum notice period', NOW + HOUR],
    ['in the past', NOW - HOUR],
    ['beyond the booking horizon', ist('2027-02-10', '10:00')],
  ])('is refused when it is %s, and nothing is stored', async (_label, startMs) => {
    const result = await submit({ preferredStarts: [startMs] });
    expect(result).toEqual({ status: 'slot-unavailable', unavailableIndexes: [0] });
    expect(await counts()).toEqual(NOTHING);
  });

  it('names which of the times is gone, so the form can say so', async () => {
    const result = await submit({ preferredStarts: [WED_10, ist('2026-12-20', '10:00'), THU_10] });
    expect(result).toEqual({ status: 'slot-unavailable', unavailableIndexes: [1] });
  });

  it('is refused when the owner has blocked the time, without saying why (BR-BKG-012)', async () => {
    await prisma.scheduleEntry.create({
      data: { staffId, kind: 'BLOCK', startAt: new Date(WED_10), endAt: new Date(WED_11) },
    });
    const result = await submit({ preferredStarts: [WED_10] });
    expect(result).toEqual({ status: 'slot-unavailable', unavailableIndexes: [0] });
    expect(Object.keys(result).sort()).toEqual(['status', 'unavailableIndexes']);
    // The hour after the block is still offered.
    created(await submit({ preferredStarts: [WED_11] }));
  });

  it('judges a time for the whole booking length: a long booking does not fit where a short one does', async () => {
    created(
      await submit({
        email: 'a@example.test',
        serviceSlugs: ['svc-a'],
        preferredStarts: [ist('2026-12-16', '17:00')],
      }),
    );
    const long = await submit({
      email: 'b@example.test',
      serviceSlugs: ['svc-a', 'svc-b'],
      preferredStarts: [ist('2026-12-16', '17:00')],
    });
    expect(long).toEqual({ status: 'slot-unavailable', unavailableIndexes: [0] });
  });
});

describe('what cannot be submitted', () => {
  it('refuses an unknown service', async () => {
    expect(await submit({ serviceSlugs: ['no-such-service'] })).toEqual({
      status: 'services-unavailable',
      reason: 'unknown',
    });
    expect(await counts()).toEqual(NOTHING);
  });

  it.each([
    ['no services', { serviceSlugs: [] }, 'serviceSlugs'],
    ['four services', { serviceSlugs: ['svc-a', 'svc-b', 'svc-c', 'svc-d'] }, 'serviceSlugs'],
    ['the same service twice', { serviceSlugs: ['svc-a', 'svc-a'] }, 'serviceSlugs'],
    ['no time', { preferredStarts: [] }, 'preferredStarts'],
    ['the same time twice', { preferredStarts: [WED_10, WED_10] }, 'preferredStarts'],
    ['four times', { preferredStarts: [WED_10, WED_11, WED_14, THU_10] }, 'preferredStarts'],
    ['a blank name', { name: '  ' }, 'name'],
    ['a bad e-mail address', { email: 'not-an-address' }, 'email'],
    ['a phone number that is text', { phone: 'call me' }, 'phone'],
    ['a short idempotency key', { idempotencyKey: 'short' }, 'idempotencyKey'],
  ])('refuses %s and names the field', async (_label, over, field) => {
    const result = await submit(over);
    expect(result.status).toBe('invalid');
    if (result.status === 'invalid') expect(result.issues.map((i) => i.field)).toContain(field);
    expect(await counts()).toEqual(NOTHING);
  });

  it.each([null, undefined, 'text', 42, []])(
    'refuses the input %j without throwing',
    async (input) => {
      expect(await submitAppointmentRequest(input, deps())).toMatchObject({ status: 'invalid' });
    },
  );

  it('does nothing when the business has no settings or no stylist yet', async () => {
    await prisma.businessProfile.deleteMany();
    expect(await submit()).toEqual({ status: 'not-configured' });
    await prisma.availabilityRule.deleteMany();
    await prisma.staff.deleteMany();
    expect(await submit()).toEqual({ status: 'not-configured' });
    expect(await counts()).toEqual(NOTHING);
  });
});

describe('a returning customer', () => {
  it('is one customer: the latest name and phone are kept, first-seen is not moved, last-seen is', async () => {
    const first = created(await submit());
    await prisma.appointment.update({
      where: { id: first.request.id },
      data: { status: 'REJECTED' },
    });
    created(
      await submit(
        { name: 'Asha R.', phone: '+44 20 7183 8750', preferredStarts: [WED_11] },
        { now: () => NOW + HOUR },
      ),
    );
    const customers = await prisma.customer.findMany();
    expect(customers).toHaveLength(1);
    expect(customers[0]).toMatchObject({ name: 'Asha R.', phoneE164: '+442071838750' });
    expect(customers[0]?.firstSeenAt.getTime()).toBe(NOW);
    expect(customers[0]?.lastSeenAt.getTime()).toBe(NOW + HOUR);
  });
});

describe('public references', () => {
  it('draws a new reference when one is already taken', async () => {
    const refA = Uint8Array.from({ length: 32 }, (_v, i) => i); // ABCD-EFGH
    const refB = Uint8Array.from({ length: 32 }, (_v, i) => i + 8);
    const random = queuedBytes(refA, filler(1), refA, filler(2), refB, filler(3));
    const first = created(await submit({ email: 'a@example.test' }, { randomBytes: random.next }));
    expect(first.request.publicRef).toBe('ABCD-EFGH');
    const second = created(await submit({ email: 'b@example.test' }, { randomBytes: random.next }));
    expect(second.request.publicRef).not.toBe('ABCD-EFGH');
    expect(second.request.publicRef).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(random.left()).toBe(0);
    expect(await counts()).toMatchObject({ customers: 2, appointments: 2, outbox: 2 });
  });

  it('gives up with an error, and stores nothing for the request, after three collisions in a row', async () => {
    const refA = Uint8Array.from({ length: 32 }, (_v, i) => i);
    const random = queuedBytes(refA, filler(1), refA, filler(2), refA, filler(3), refA, filler(4));
    created(await submit({ email: 'a@example.test' }, { randomBytes: random.next }));
    await expect(submit({ email: 'b@example.test' }, { randomBytes: random.next })).rejects.toThrow(
      'public reference',
    );
    expect(await counts()).toMatchObject({ customers: 1, appointments: 1, outbox: 1 });
  });
});
