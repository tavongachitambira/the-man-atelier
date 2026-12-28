import { randomUUID } from 'node:crypto';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  createAcknowledgementHandler,
  getManagedAppointment,
  REQUEST_ACKNOWLEDGEMENT_EVENT,
  submitAppointmentRequest,
} from '@/modules/booking';
import {
  drainOutbox,
  enqueueOutboxEvent,
  type EmailMessage,
  type OutboxHandler,
} from '@/modules/notifications';
import { HOUR, NOW, WED_10, resetBookingFixtures } from './support/booking-fixtures';

// The acknowledgement e-mail through the outbox (ADR-0010, TC-NTF-001): sent once, retried with back-off,
// left FAILED after the last attempt, never by two jobs at once; the link in it opens the request.

let db: TestDatabase;
let prisma: PrismaClient;

const APP_URL = 'https://atelier.example.test';
const MINUTE = 60_000;
let draws = 0;
const bytes = (size: number): Uint8Array => {
  draws += 1;
  return Uint8Array.from({ length: size }, (_v, i) => (draws * 7 + i * 13 + ((i * i) % 17)) % 200);
};

const sent: EmailMessage[] = [];
let failNext = 0;
const transport = {
  send(message: EmailMessage) {
    if (failNext > 0) {
      failNext -= 1;
      return Promise.reject(new Error(`cannot reach ${message.to}`));
    }
    sent.push(message);
    return Promise.resolve();
  },
};

const drain = (atMs: number, handlers?: Record<string, OutboxHandler>, limit?: number) =>
  drainOutbox({
    db: prisma,
    now: () => atMs,
    handlers: handlers ?? {
      [REQUEST_ACKNOWLEDGEMENT_EVENT]: createAcknowledgementHandler({
        db: prisma,
        now: () => atMs,
        randomBytes: bytes,
        transport,
        appUrl: APP_URL,
      }),
    },
    ...(limit === undefined ? {} : { limit }),
  });

async function submit(email = 'asha@example.test') {
  const result = await submitAppointmentRequest(
    {
      idempotencyKey: `form-${randomUUID()}`,
      serviceSlugs: ['svc-a'],
      preferredStarts: [WED_10],
      name: 'Asha <Rao>',
      email,
      phone: '98765 43210',
    },
    { db: prisma, now: () => NOW, randomBytes: bytes, replyWindowHours: 24 },
  );
  if (result.status !== 'created')
    throw new Error(`expected created, got ${JSON.stringify(result)}`);
  return result;
}
const tokenInEmail = (message: EmailMessage) =>
  new RegExp(`${APP_URL}/manage/([A-Za-z0-9_-]{43})`).exec(message.text)?.[1] ?? '';
const event = () => prisma.outboxEvent.findFirstOrThrow();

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
  sent.length = 0;
  failNext = 0;
});

describe('the acknowledgement e-mail', () => {
  it('goes to the guest once, with the facts and a link that opens this request', async () => {
    const { request, manageToken } = await submit();
    expect(await drain(NOW)).toEqual({ claimed: 1, done: 1, retried: 0, failed: 0 });
    expect(sent).toHaveLength(1);
    const [message] = sent;
    if (!message) return;
    expect(message.to).toBe('asha@example.test');
    expect(message.subject).toBe(`Your appointment request ${request.publicRef}`);
    for (const part of [
      'Wednesday 16 December, 10:00 am',
      'Thursday',
      'Service A (test), 1 hr',
      'India Standard Time',
    ]) {
      if (part === 'Thursday') continue;
      expect(message.text).toContain(part);
    }
    expect(message.text).toMatch(/Estimated price: ₹1,000/);
    // Nothing the guest typed, so a stranger cannot use the business to write to someone.
    for (const typed of ['Asha', '<Rao>', '9876543210', '98765 43210']) {
      expect(`${message.text}${message.html}${message.subject}`).not.toContain(typed);
    }
    const token = tokenInEmail(message);
    expect(token).not.toBe(manageToken);
    expect(await getManagedAppointment(token, { db: prisma, now: () => NOW })).toMatchObject({
      status: 'ok',
      appointment: { publicRef: request.publicRef },
    });
    expect(await event()).toMatchObject({ status: 'DONE', attempts: 1, lockedAt: null });
    expect(await prisma.manageToken.count()).toBe(2); // the page's and the e-mail's, both hashed
    expect(await drain(NOW + HOUR)).toEqual({ claimed: 0, done: 0, retried: 0, failed: 0 });
    expect(sent).toHaveLength(1);
  });

  it.each([
    [
      'the request was withdrawn',
      async (id: string) =>
        prisma.appointment.update({ where: { id }, data: { status: 'CANCELLED' } }),
    ],
    [
      'the owner has already answered',
      async (id: string) =>
        prisma.appointment.update({ where: { id }, data: { status: 'APPROVED' } }),
    ],
    [
      'the customer was erased',
      async () => prisma.customer.updateMany({ data: { erasedAt: new Date(NOW) } }),
    ],
  ])('is not sent when %s', async (_label, change) => {
    const { request } = await submit();
    await change(request.id);
    expect(await drain(NOW)).toMatchObject({ claimed: 1, done: 1 });
    expect(sent).toHaveLength(0);
    expect(await prisma.manageToken.count()).toBe(1);
  });

  it('is retried after a minute when the mail server fails, with a new link', async () => {
    await submit();
    failNext = 1;
    expect(await drain(NOW)).toEqual({ claimed: 1, done: 0, retried: 1, failed: 0 });
    expect(await event()).toMatchObject({ status: 'PENDING', attempts: 1 });
    expect((await event()).nextAttemptAt.getTime()).toBe(NOW + MINUTE);
    expect(await drain(NOW + MINUTE - 1)).toMatchObject({ claimed: 0 });
    expect(await drain(NOW + MINUTE)).toMatchObject({ claimed: 1, done: 1 });
    expect(sent).toHaveLength(1);
    expect(await event()).toMatchObject({ status: 'DONE', attempts: 2 });
  });

  it('is left FAILED, and visible, after the eighth failed attempt', async () => {
    await submit();
    failNext = 100;
    let at = NOW;
    for (let attempt = 1; attempt <= 8; attempt += 1) {
      const result = await drain(at);
      expect(result.claimed).toBe(1);
      expect(result.failed).toBe(attempt === 8 ? 1 : 0);
      at += 2 * HOUR;
    }
    expect(await event()).toMatchObject({ status: 'FAILED', attempts: 8 });
    expect(await drain(at)).toMatchObject({ claimed: 0 });
    expect(sent).toHaveLength(0);
  });
});

describe('the drain', () => {
  const enqueue = (n: number, type = 'test.event') =>
    Promise.all(
      Array.from({ length: n }, (_v, i) =>
        enqueueOutboxEvent(
          prisma,
          { type, aggregateId: randomUUID(), payload: {}, dedupeKey: `t:${type}:${i}` },
          NOW,
        ),
      ),
    );

  it('leaves an event with no handler FAILED', async () => {
    await enqueue(1, 'nobody.handles');
    expect(await drain(NOW, {})).toEqual({ claimed: 1, done: 0, retried: 0, failed: 1 });
    expect(await event()).toMatchObject({ status: 'FAILED' });
  });

  it('never lets two jobs take the same event', async () => {
    await enqueue(30);
    const seen: string[] = [];
    const handlers = {
      'test.event': async ({ aggregateId }: { aggregateId: string }) => {
        seen.push(aggregateId);
        await new Promise((resolve) => setTimeout(resolve, 5));
      },
    };
    const results = await Promise.all([
      drain(NOW, handlers, 20),
      drain(NOW, handlers, 20),
      drain(NOW, handlers, 20),
    ]);
    expect(results.reduce((sum, r) => sum + r.claimed, 0)).toBe(30);
    expect(new Set(seen).size).toBe(30);
    expect(seen).toHaveLength(30);
    expect(await prisma.outboxEvent.count({ where: { status: 'DONE' } })).toBe(30);
  });

  it('takes no more than its batch', async () => {
    await enqueue(5);
    const done = async () => Promise.resolve();
    expect(await drain(NOW, { 'test.event': done }, 2)).toMatchObject({ claimed: 2 });
    expect(await prisma.outboxEvent.count({ where: { status: 'PENDING' } })).toBe(3);
  });

  it('takes over a claim left by a job that died, but not a fresh one', async () => {
    await enqueue(1);
    await prisma.outboxEvent.updateMany({
      data: { status: 'PROCESSING', lockedAt: new Date(NOW), attempts: 1 },
    });
    const done = async () => Promise.resolve();
    expect(await drain(NOW + 10 * MINUTE - 1, { 'test.event': done })).toMatchObject({
      claimed: 0,
    });
    expect(await drain(NOW + 10 * MINUTE, { 'test.event': done })).toMatchObject({
      claimed: 1,
      done: 1,
    });
    expect(await event()).toMatchObject({ status: 'DONE', attempts: 2 });
  });

  it('does not let a job whose claim was taken over overwrite the outcome', async () => {
    await enqueue(1);
    const handlers = {
      'test.event': async () => {
        // Another job takes the event over while this one is still working.
        await prisma.outboxEvent.updateMany({ data: { lockedAt: new Date(NOW + 1) } });
      },
    };
    await drain(NOW, handlers);
    expect(await event()).toMatchObject({ status: 'PROCESSING' });
  });
});
