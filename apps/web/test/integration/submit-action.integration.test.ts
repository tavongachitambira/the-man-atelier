import { randomUUID } from 'node:crypto';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { submitRequestAction } from '@/app/(book)/book/actions';
import { CONFIRMATION_COOKIE, decodeConfirmation } from '@/lib/confirmation';
import type { SubmitActionState } from '@/lib/request-form';
import type * as Booking from '@/modules/booking';
import { handleOpenManageLink, RATE_LIMIT_RULES, type GuestDeps } from '@/modules/booking';
import { ist, NOW, resetBookingFixtures, THU_10, WED_10 } from './support/booking-fixtures';

// The Server Action the request form posts to, with Next's request APIs stubbed and a real database: what it
// stores, what it hands the confirmation page, and what comes back to the form when it cannot send.

const next = vi.hoisted(
  (): {
    ip: string;
    setCookie: ReturnType<typeof vi.fn<(name: string, value: string, options: object) => void>>;
    refresh: ReturnType<typeof vi.fn<() => void>>;
    deps: unknown;
  } => ({ ip: '203.0.113.1', setCookie: vi.fn(), refresh: vi.fn(), deps: undefined }),
);

class Redirected extends Error {
  constructor(readonly to: string) {
    super('redirect');
  }
}

vi.mock('next/headers', () => ({
  headers: () => Promise.resolve(new Headers({ 'x-forwarded-for': next.ip })),
  cookies: () => Promise.resolve({ set: next.setCookie }),
}));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Redirected(to);
  },
  unstable_rethrow: () => undefined,
}));
vi.mock('next/cache', () => ({ refresh: next.refresh }));
vi.mock('@/modules/booking', async (importOriginal) => ({
  ...(await importOriginal<typeof Booking>()),
  createGuestDeps: () => next.deps,
}));

let db: TestDatabase;
let prisma: PrismaClient;
let caller = 0;

const deps = (): GuestDeps => ({
  db: prisma,
  now: () => NOW,
  randomBytes: (size) => crypto.getRandomValues(new Uint8Array(size)),
  replyWindowHours: 24,
});

interface Posted {
  readonly key?: string;
  readonly services?: string[];
  readonly starts?: (number | '')[];
  readonly name?: string;
  readonly email?: string;
  readonly phone?: string;
}

function formData({
  key = randomUUID(),
  services = ['svc-a'],
  starts = [WED_10, THU_10, ''],
  name = 'Asha Rao',
  email = `guest-${randomUUID()}@example.test`,
  phone = '98765 43210',
}: Posted = {}): FormData {
  const data = new FormData();
  data.set('idempotencyKey', key);
  for (const service of services) data.append('service', service);
  for (const start of starts) data.append('start', String(start));
  data.set('name', name);
  data.set('email', email);
  data.set('phone', phone);
  return data;
}

/** The action either refuses with a state or redirects. */
async function submit(
  data: FormData,
  previous: SubmitActionState = null,
): Promise<{ state: SubmitActionState; redirectedTo: string | null }> {
  try {
    return { state: await submitRequestAction(previous, data), redirectedTo: null };
  } catch (error) {
    if (error instanceof Redirected) return { state: null, redirectedTo: error.to };
    throw error;
  }
}

const refused = async (data: FormData) => {
  const { state } = await submit(data);
  if (!state) throw new Error('expected a refusal');
  return state;
};

const lastConfirmation = () => {
  const [name, value, options] = next.setCookie.mock.lastCall ?? [];
  return { name, options, view: decodeConfirmation(value) };
};

beforeAll(async () => {
  Object.assign(process.env, { APP_ENV: 'local', APP_URL: 'http://localhost:3000' });
  db = await createTestDatabase();
  process.env.DATABASE_URL = db.url;
  prisma = createPrismaClient({ connectionString: db.url });
});
afterAll(async () => {
  await prisma?.$disconnect();
  await db?.drop();
});
beforeEach(async () => {
  await resetBookingFixtures(prisma);
  next.deps = deps();
  next.ip = `203.0.113.${(caller += 1)}`;
  next.setCookie.mockClear();
  next.refresh.mockClear();
});

describe('submitRequestAction, sent', () => {
  it('stores the request, hands the confirmation page its view in a private cookie and redirects there', async () => {
    const { redirectedTo } = await submit(formData({ services: ['svc-b', 'svc-a'] }));

    expect(redirectedTo).toBe('/book/received');
    const stored = await prisma.appointment.findFirstOrThrow();
    expect(stored.status).toBe('REQUESTED');
    const { name, options, view } = lastConfirmation();
    expect(name).toBe(CONFIRMATION_COOKIE);
    expect(options).toEqual({
      path: '/book/received',
      maxAge: 30 * 60,
      httpOnly: true,
      sameSite: 'strict',
      secure: false, // local only; true everywhere else
    });
    expect(view).toMatchObject({
      reference: stored.publicRef,
      replyBy: 'Wednesday 16 December, 10:00 am',
      services: ['Service B (test)', 'Service A (test)'],
      times: ['Wed 16 Dec, 10:00 am', 'Thu 17 Dec, 10:00 am'],
      estimate: 'From ₹2,500',
      zone: 'All times are in India Standard Time.',
    });
    // The link on the confirmation page is the guest's own manage link.
    const token = view?.managePath?.replace('/manage/', '') ?? '';
    const opened = await handleOpenManageLink(token, { ip: next.ip }, deps());
    expect(opened).toMatchObject({ ok: true });
  });

  it('gives the same confirmation for a repeated submission, without storing it twice', async () => {
    const data = formData();
    await submit(data);
    const first = lastConfirmation().view;

    const { redirectedTo } = await submit(data);

    expect(redirectedTo).toBe('/book/received');
    expect(lastConfirmation().view?.reference).toBe(first?.reference);
    expect(await prisma.appointment.count()).toBe(1);
  });
});

describe('submitRequestAction, refused', () => {
  it('puts each mistake beside its field, keeps what was typed and stores nothing', async () => {
    const data = formData({ starts: ['', THU_10, ''], phone: '12', email: 'asha' });

    const first = await refused(data);

    expect(first.errors.map((error) => error.field)).toEqual(['start-1', 'email', 'phone']);
    expect(first.values).toMatchObject({
      starts: ['', String(THU_10), ''],
      name: 'Asha Rao',
      email: 'asha',
      phone: '12',
    });
    expect(first.attempt).toBe(1);
    const second = await submit(data, first);
    expect(second.state?.attempt).toBe(2);
    expect(await prisma.appointment.count()).toBe(0);
    expect(next.setCookie).not.toHaveBeenCalled();
  });

  it('says which time has gone and offers nearby ones, clearing only that choice (UC-01 A1)', async () => {
    const gap = ist('2026-12-16', '13:00'); // the stylist is away between sessions

    const state = await refused(formData({ starts: [WED_10, '', gap] }));

    expect(state.errors).toEqual([
      {
        field: 'start-3',
        message:
          'Wed 16 Dec, 1:00 pm is no longer available. Nearby times: Wed 16 Dec, 11:30 am; ' +
          'Wed 16 Dec, 12:00 pm; Wed 16 Dec, 2:00 pm.',
      },
    ]);
    expect(state.values.starts).toEqual([String(WED_10), '', '']);
    expect(next.refresh).toHaveBeenCalledOnce();
    expect(await prisma.appointment.count()).toBe(0);
  });

  it('sends the guest back to the services when one is no longer offered', async () => {
    const state = await refused(formData({ services: ['svc-a', 'gone'] }));

    expect(state.errors).toEqual([
      {
        field: 'services',
        message: 'One of the services is no longer offered. Choose your services again.',
      },
    ]);
  });

  it('offers a blank form when the key was used for different details', async () => {
    const key = randomUUID();
    await submit(formData({ key }));

    const state = await refused(formData({ key, starts: [THU_10] }));

    expect(state).toMatchObject({ startAgain: true, errors: [{ field: null }] });
    expect(await prisma.appointment.count()).toBe(1);
  });

  it('asks a fast sender to wait, keeping what was typed', async () => {
    for (let i = 0; i < RATE_LIMIT_RULES.submitPerIp.capacity; i += 1) {
      await refused(formData({ name: '' }));
    }

    const state = await refused(formData({ name: 'Ravi' }));

    expect(state).toMatchObject({
      code: 'RATE_LIMITED',
      errors: [{ field: null, message: 'Too many attempts. Wait about 10 minutes and try again.' }],
      values: { name: 'Ravi' },
    });
  });

  it('answers an unexpected failure without losing the form or its key', async () => {
    next.deps = { ...deps(), db: undefined }; // any use of the database now throws
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const key = randomUUID();

    const state = await refused(formData({ key }));

    expect(state).toMatchObject({
      code: 'UNEXPECTED',
      values: { idempotencyKey: key, name: 'Asha Rao' },
      errors: [{ field: null }],
    });
    logged.mockRestore();
  });
});
