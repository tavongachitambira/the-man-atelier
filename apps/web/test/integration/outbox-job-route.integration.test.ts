import { randomUUID } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resetBookingFixtures, WED_10 } from './support/booking-fixtures';

// The job route end to end: authentication, the drain, and the Mailpit adapter against a stand-in mail
// server. The environment is read once, so it is set before anything that reads it is imported.

const SECRET = 'test-secret-that-is-at-least-32-characters';
let db: TestDatabase;
let prisma: PrismaClient;
let mail: Server;
const received: { path: string; body: { To: { Email: string }[]; Text: string } }[] = [];

beforeAll(async () => {
  db = await createTestDatabase();
  prisma = createPrismaClient({ connectionString: db.url });
  await resetBookingFixtures(prisma);
  mail = createServer((request, response) => {
    let raw = '';
    request.on('data', (chunk) => (raw += String(chunk)));
    request.on('end', () => {
      received.push({
        path: request.url ?? '',
        body: JSON.parse(raw) as (typeof received)[number]['body'],
      });
      response.writeHead(200, { 'content-type': 'application/json' }).end('{"ID":"x"}');
    });
  });
  await new Promise<void>((resolve) => mail.listen(0, '127.0.0.1', resolve));
  Object.assign(process.env, {
    APP_ENV: 'local',
    APP_URL: 'http://localhost:3000',
    DATABASE_URL: db.url,
    CRON_SECRET: SECRET,
    MAILPIT_URL: `http://127.0.0.1:${(mail.address() as AddressInfo).port}`,
  });
});
afterAll(async () => {
  await new Promise((resolve) => mail.close(resolve));
  await prisma?.$disconnect();
  await db?.drop();
});

const call = async (authorization?: string) => {
  const { POST } = await import('@/app/api/jobs/outbox/route');
  return POST(
    new Request('http://localhost:3000/api/jobs/outbox', {
      method: 'POST',
      headers: authorization ? { authorization } : {},
    }),
  );
};

describe('POST /api/jobs/outbox', () => {
  it('refuses a call without the secret and does nothing', async () => {
    const { submitAppointmentRequest } = await import('@/modules/booking');
    const result = await submitAppointmentRequest(
      {
        idempotencyKey: `form-${randomUUID()}`,
        serviceSlugs: ['svc-a'],
        preferredStarts: [WED_10],
        name: 'Asha',
        email: 'asha@example.test',
        phone: '98765 43210',
      },
      {
        db: prisma,
        now: () => Date.UTC(2026, 11, 15, 4, 30),
        randomBytes: (n) => Uint8Array.from({ length: n }, (_v, i) => i + 1),
        replyWindowHours: 24,
      },
    );
    expect(result.status).toBe('created');
    for (const header of [undefined, 'Bearer wrong', SECRET]) {
      expect((await call(header)).status).toBe(401);
    }
    expect(received).toHaveLength(0);
    expect(await prisma.outboxEvent.count({ where: { status: 'PENDING' } })).toBe(1);
  });

  it('sends what is due when the secret is right, and reports the counts', async () => {
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ claimed: 1, done: 1, retried: 0, failed: 0 });
    expect(received).toHaveLength(1);
    expect(received[0]?.path).toBe('/api/v1/send');
    expect(received[0]?.body.To).toEqual([{ Email: 'asha@example.test' }]);
    expect(received[0]?.body.Text).toContain('http://localhost:3000/manage/');
  });
});
