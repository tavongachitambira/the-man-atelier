import { randomUUID } from 'node:crypto';
import { createPrismaClient, type PrismaClient } from '@repo/database';
import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { findBookableServices, listPublicCatalogue } from '@/modules/catalog-services';
import { getAvailability, type AvailabilityResult } from '@/modules/scheduling';

// TC-BKG-002: availability excludes occupied times and respects hours, notice and horizon.
// TC-ADM-013: availability settings drive the offered times exactly.
// Real PostgreSQL, the modules' public APIs, a fixed clock. Every value below is a made-up test fixture, not a
// business fact (Q-010, Q-011, Q-012, Q-015 are unanswered).

let db: TestDatabase;
let prisma: PrismaClient;
let staffId: string;

/** Tuesday 2026-12-15, 10:00 in India. */
const NOW = Date.UTC(2026, 11, 15, 4, 30);
const WEDNESDAY = '2026-12-16';
const deps = () => ({ db: prisma, now: () => NOW });

const ist = (date: string, hhmm: string): Date => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return new Date(Date.parse(`${date}T00:00:00Z`) + (h * 60 + m - 330) * 60_000);
};
const clock = (startMs: number) => new Date(startMs + 330 * 60_000).toISOString().slice(11, 16);
const timeOfDay = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);

function startsOn(result: AvailabilityResult, date: string): string[] {
  if (result.status !== 'ok') throw new Error(`expected ok, got ${result.status}`);
  return (result.days.find((day) => day.localDate === date)?.starts ?? []).map((s) =>
    clock(s.startMs),
  );
}

const one = (slugs: string[], over: { fromDate?: string; days?: number } = {}) =>
  getAvailability(
    { serviceSlugs: slugs, fromDate: over.fromDate ?? WEDNESDAY, days: over.days ?? 1 },
    deps(),
  );

beforeAll(async () => {
  db = await createTestDatabase();
  prisma = createPrismaClient({ connectionString: db.url });
});

afterAll(async () => {
  await prisma?.$disconnect();
  await db?.drop();
});

beforeEach(async () => {
  // Children before parents (foreign keys are RESTRICT).
  await prisma.scheduleEntry.deleteMany();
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

  const catA = await prisma.serviceCategory.create({
    data: { slug: 'cat-a', name: 'Category A (test)', sortOrder: 10 },
  });
  const catB = await prisma.serviceCategory.create({
    data: { slug: 'cat-b', name: 'Category B (test)', sortOrder: 20 },
  });
  const catHidden = await prisma.serviceCategory.create({
    data: { slug: 'cat-hidden', name: 'Hidden category (test)', isVisible: false },
  });
  const catOnlyHiddenServices = await prisma.serviceCategory.create({
    data: { slug: 'cat-no-visible', name: 'No visible services (test)', sortOrder: 5 },
  });
  const base = { summary: 'Summary (test)' };
  await prisma.service.createMany({
    data: [
      {
        ...base,
        categoryId: catA.id,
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
        categoryId: catA.id,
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
        categoryId: catB.id,
        slug: 'svc-c',
        name: 'Service C (test)',
        priceType: 'CONSULTATION',
        durationMinutes: 30,
        bufferMinutes: 0,
        sortOrder: 10,
      },
      {
        ...base,
        categoryId: catA.id,
        slug: 'svc-hidden',
        name: 'Hidden service (test)',
        priceType: 'CONSULTATION',
        durationMinutes: 30,
        isVisible: false,
      },
      {
        ...base,
        categoryId: catHidden.id,
        slug: 'svc-in-hidden-category',
        name: 'In hidden category (test)',
        priceType: 'CONSULTATION',
        durationMinutes: 30,
      },
      {
        ...base,
        categoryId: catOnlyHiddenServices.id,
        slug: 'svc-only-hidden',
        name: 'Only hidden (test)',
        priceType: 'CONSULTATION',
        durationMinutes: 30,
        isVisible: false,
      },
    ],
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('catalogue', () => {
  it('lists visible categories and visible services in display order, without internal fields', async () => {
    const catalogue = await listPublicCatalogue({ db: prisma });
    expect(catalogue.map((c) => [c.slug, c.services.map((s) => s.slug)])).toEqual([
      ['cat-a', ['svc-a', 'svc-b']],
      ['cat-b', ['svc-c']],
    ]);
    const [first] = catalogue[0]?.services ?? [];
    expect(first).toMatchObject({
      priceType: 'FIXED',
      priceMinPaise: 100_000,
      durationMinutes: 60,
    });
    expect(first).not.toHaveProperty('bufferMinutes');
  });

  it('resolves a selection in the order requested, once per service', async () => {
    const lookup = await findBookableServices(['svc-b', 'svc-a', 'svc-b'], { db: prisma });
    expect(lookup.ok && lookup.services.map((s) => [s.slug, s.bufferMinutes])).toEqual([
      ['svc-b', 15],
      ['svc-a', 0],
    ]);
  });

  it('reports no selection, too many, and unknown or hidden services', async () => {
    expect(await findBookableServices([], { db: prisma })).toEqual({ ok: false, reason: 'none' });
    expect(
      await findBookableServices(['svc-a', 'svc-b', 'svc-c', 'svc-hidden'], { db: prisma }),
    ).toEqual({
      ok: false,
      reason: 'too-many',
    });
    for (const slug of ['no-such-service', 'svc-hidden', 'svc-in-hidden-category']) {
      expect(await findBookableServices(['svc-a', slug], { db: prisma })).toEqual({
        ok: false,
        reason: 'unknown',
        unknownSlugs: [slug],
      });
    }
  });
});

describe('getAvailability (TC-BKG-002)', () => {
  it('offers the working hours of a free day', async () => {
    expect(startsOn(await one(['svc-a']), WEDNESDAY)).toEqual([
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '14:00',
      '14:30',
      '15:00',
      '15:30',
      '16:00',
      '16:30',
      '17:00',
    ]);
  });

  it('excludes times taken by active entries, and lets a booking touch an entry', async () => {
    await prisma.scheduleEntry.create({
      data: {
        staffId,
        kind: 'BLOCK',
        startAt: ist(WEDNESDAY, '11:00'),
        endAt: ist(WEDNESDAY, '12:00'),
      },
    });
    expect(startsOn(await one(['svc-a']), WEDNESDAY)).toEqual([
      '10:00',
      '12:00',
      '14:00',
      '14:30',
      '15:00',
      '15:30',
      '16:00',
      '16:30',
      '17:00',
    ]);
  });

  it('ignores released entries', async () => {
    await prisma.scheduleEntry.create({
      data: {
        staffId,
        kind: 'BLOCK',
        status: 'RELEASED',
        startAt: ist(WEDNESDAY, '14:00'),
        endAt: ist(WEDNESDAY, '15:00'),
      },
    });
    expect(startsOn(await one(['svc-a']), WEDNESDAY)).toContain('14:00');
  });

  it('uses the sum of durations plus one buffer per service for several services (BR-BKG-011)', async () => {
    const result = await one(['svc-a', 'svc-b']);
    // 60 + (90 + 15) = 165 minutes: only 10:00 fits the morning, and 14:00 to 15:00 the afternoon.
    expect(startsOn(result, WEDNESDAY)).toEqual(['10:00', '14:00', '14:30', '15:00']);
    expect(result.status === 'ok' && result.totalDurationMinutes).toBe(150);
  });

  it('applies minimum notice on top of the hours, today included', async () => {
    // Now is 10:00 with 120 minutes of notice: today's first possible start is 12:00.
    const result = await one(['svc-a'], { fromDate: '2026-12-15' });
    expect(startsOn(result, '2026-12-15')).toEqual([
      '12:00',
      '14:00',
      '14:30',
      '15:00',
      '15:30',
      '16:00',
      '16:30',
      '17:00',
    ]);
  });

  it('stops at the booking horizon and reports where the range ends', async () => {
    const result = await one(['svc-a'], { fromDate: '2026-12-28', days: 14 });
    expect(result.status === 'ok' && result.range).toEqual({
      fromDate: '2026-12-28',
      toDate: '2026-12-29',
      // 14 days before the 28th is the 14th, which is before today, so it clamps to today (the 15th)
      previousFromDate: '2026-12-15',
      nextFromDate: null,
    });
    expect(startsOn(result, '2026-12-29')).not.toEqual([]);
  });

  it('clamps a start date into the bookable range', async () => {
    const past = await one(['svc-a'], { fromDate: '2020-01-01', days: 3 });
    expect(past.status === 'ok' && past.range.fromDate).toBe('2026-12-15');
    const far = await one(['svc-a'], { fromDate: '2030-01-01', days: 3 });
    expect(far.status === 'ok' && [far.range.fromDate, far.range.toDate]).toEqual([
      '2026-12-29',
      '2026-12-29',
    ]);
  });

  it('pages through the range with previous and next start dates', async () => {
    const first = await one(['svc-a'], { fromDate: '2026-12-15', days: 7 });
    expect(first.status === 'ok' && first.range).toEqual({
      fromDate: '2026-12-15',
      toDate: '2026-12-21',
      previousFromDate: null,
      nextFromDate: '2026-12-22',
    });
    const second = await one(['svc-a'], { fromDate: '2026-12-22', days: 7 });
    expect(second.status === 'ok' && second.range).toEqual({
      fromDate: '2026-12-22',
      toDate: '2026-12-28',
      previousFromDate: '2026-12-15',
      nextFromDate: '2026-12-29',
    });
  });

  it('lists only dates that have an offered start', async () => {
    const result = await one(['svc-a'], { fromDate: '2026-12-19', days: 4 });
    // Saturday 19th is a working day; Sunday 20th and Monday 21st are not; Tuesday 22nd is.
    expect(result.status === 'ok' && result.days.map((d) => d.localDate)).toEqual([
      '2026-12-19',
      '2026-12-22',
    ]);
  });

  it('counts only appointments toward the daily cap, by the local date they start', async () => {
    await prisma.businessProfile.update({ where: { id: 1 }, data: { dailyCap: 1 } });
    // Since Slice 2 an APPOINTMENT entry needs a real appointment (foreign key), so make one.
    const appointment = await prisma.appointment.create({
      data: {
        publicRef: 'CAP-0001',
        idempotencyKey: randomUUID(),
        requestHash: 'a'.repeat(64),
        replyBy: new Date('2099-01-01T00:00:00Z'),
        totalDurationMinutes: 60,
        staff: { connect: { id: staffId } },
        customer: {
          create: {
            name: 'Cap Guest (test)',
            email: 'cap-guest@example.test',
            phoneE164: '+919876500001',
          },
        },
      },
    });
    await prisma.scheduleEntry.create({
      data: {
        staffId,
        kind: 'APPOINTMENT',
        appointmentId: appointment.id,
        startAt: ist(WEDNESDAY, '10:00'),
        endAt: ist(WEDNESDAY, '11:00'),
      },
    });
    await prisma.scheduleEntry.create({
      data: {
        staffId,
        kind: 'BLOCK',
        startAt: ist('2026-12-17', '10:00'),
        endAt: ist('2026-12-17', '11:00'),
      },
    });
    const result = await one(['svc-a'], { days: 3 });
    expect(startsOn(result, WEDNESDAY)).toEqual([]);
    expect(startsOn(result, '2026-12-17')).not.toEqual([]); // a block does not count
    expect(startsOn(result, '2026-12-18')).not.toEqual([]);
  });
});

describe('getAvailability: settings drive the offered times (TC-ADM-013)', () => {
  it('follows the slot granularity', async () => {
    await prisma.businessProfile.update({ where: { id: 1 }, data: { slotGranularityMinutes: 60 } });
    expect(startsOn(await one(['svc-a']), WEDNESDAY)).toEqual([
      '10:00',
      '11:00',
      '12:00',
      '14:00',
      '15:00',
      '16:00',
      '17:00',
    ]);
  });

  it('follows the minimum notice', async () => {
    await prisma.businessProfile.update({ where: { id: 1 }, data: { minNoticeMinutes: 0 } });
    expect(startsOn(await one(['svc-a'], { fromDate: '2026-12-15' }), '2026-12-15')[0]).toBe(
      '10:00',
    );
    await prisma.businessProfile.update({ where: { id: 1 }, data: { minNoticeMinutes: 24 * 60 } });
    // 24 hours from Tuesday 10:00 is Wednesday 10:00, so today offers nothing and Wednesday starts at 10:00.
    const result = await one(['svc-a'], { fromDate: '2026-12-15', days: 2 });
    expect(startsOn(result, '2026-12-15')).toEqual([]);
    expect(startsOn(result, WEDNESDAY)[0]).toBe('10:00');
  });

  it('follows the booking horizon', async () => {
    await prisma.businessProfile.update({ where: { id: 1 }, data: { bookingHorizonDays: 1 } });
    const result = await one(['svc-a'], { fromDate: '2026-12-15', days: 10 });
    expect(result.status === 'ok' && result.days.map((d) => d.localDate)).toEqual([
      '2026-12-15',
      WEDNESDAY,
    ]);
  });

  it('follows weekly hours, including validity dates', async () => {
    await prisma.availabilityRule.deleteMany();
    await prisma.availabilityRule.create({
      data: {
        staffId,
        weekday: 3,
        startLocal: timeOfDay('09:00'),
        endLocal: timeOfDay('11:00'),
        validFrom: new Date('2026-12-23T00:00:00Z'),
      },
    });
    const result = await one(['svc-a'], { fromDate: '2026-12-15', days: 15 });
    expect(result.status === 'ok' && result.days.map((d) => d.localDate)).toEqual(['2026-12-23']);
    expect(startsOn(result, '2026-12-23')).toEqual(['09:00', '09:30', '10:00']);
  });

  it('follows exceptions: a holiday, a part-day closure, and extra hours', async () => {
    await prisma.availabilityException.createMany({
      data: [
        {
          staffId,
          localDate: new Date('2026-12-17T00:00:00Z'),
          kind: 'CLOSED',
          reason: 'holiday (test)',
        },
        {
          staffId,
          localDate: new Date('2026-12-18T00:00:00Z'),
          kind: 'CLOSED',
          startLocal: timeOfDay('14:00'),
          endLocal: timeOfDay('16:00'),
        },
        {
          staffId,
          localDate: new Date('2026-12-21T00:00:00Z'),
          kind: 'EXTRA_HOURS',
          startLocal: timeOfDay('10:00'),
          endLocal: timeOfDay('12:00'),
        },
      ],
    });
    const result = await one(['svc-a'], { fromDate: '2026-12-16', days: 6 });
    expect(startsOn(result, '2026-12-17')).toEqual([]);
    expect(startsOn(result, '2026-12-18')).toEqual([
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '16:00',
      '16:30',
      '17:00',
    ]);
    expect(startsOn(result, '2026-12-21')).toEqual(['10:00', '10:30', '11:00']);
  });
});

describe('getAvailability: refusals and faults', () => {
  it('reports an invalid selection instead of guessing', async () => {
    expect(await one([])).toEqual({ status: 'invalid-selection', reason: 'none' });
    expect(await one(['svc-a', 'svc-b', 'svc-c', 'svc-a2'])).toEqual({
      status: 'invalid-selection',
      reason: 'too-many',
    });
    expect(await one(['svc-hidden'])).toEqual({ status: 'invalid-selection', reason: 'unknown' });
  });

  it('offers nothing when the business is not configured', async () => {
    await prisma.businessProfile.delete({ where: { id: 1 } });
    expect(await one(['svc-a'])).toEqual({ status: 'not-configured' });
  });

  it('offers nothing when there is no active stylist', async () => {
    await prisma.staff.updateMany({ data: { isActive: false } });
    expect(await one(['svc-a'])).toEqual({ status: 'not-configured' });
  });

  it('offers nothing, and logs a stable event, when the time zone setting is invalid', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await prisma.businessProfile.update({
      where: { id: 1 },
      data: { timezone: 'Mars/Olympus_Mons' },
    });
    expect(await one(['svc-a'])).toEqual({ status: 'not-configured' });
    expect(logged).toHaveBeenCalledTimes(1);
    const line = JSON.parse(String(logged.mock.calls[0]?.[0])) as Record<string, unknown>;
    expect(line).toMatchObject({ level: 'error', event: 'scheduling.invalid_configuration' });
    expect(JSON.stringify(line)).not.toContain('Mars');
  });

  it('rejects a nonsensical number of days', async () => {
    for (const days of [0, 63, 1.5]) {
      await expect(getAvailability({ serviceSlugs: ['svc-a'], days }, deps())).rejects.toThrow(
        RangeError,
      );
    }
  });

  it('does not reveal why a time is unavailable', async () => {
    await prisma.scheduleEntry.create({
      data: {
        staffId,
        kind: 'BLOCK',
        reason: 'private reason (test)',
        startAt: ist(WEDNESDAY, '11:00'),
        endAt: ist(WEDNESDAY, '12:00'),
      },
    });
    expect(JSON.stringify(await one(['svc-a']))).not.toContain('private reason');
  });
});
