import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  AvailabilityExceptionKind,
  createPrismaClient,
  ServicePriceType,
  type PrismaClient,
} from '../src';
import {
  CHECK_VIOLATION,
  createTestDatabase,
  FOREIGN_KEY_VIOLATION,
  UNIQUE_VIOLATION,
  type TestDatabase,
} from '../src/testing';

// Slice 1 schema tests: each constraint on the catalogue and availability tables exists and behaves as
// documented (docs/06-database/database-schema.md; test cases TC-DAT-*). Constraint names are asserted so a
// renamed or dropped constraint fails loudly.

let db: TestDatabase;
let client: pg.Client;
let prisma: PrismaClient;
let staffId: string;
let categoryId: string;

beforeAll(async () => {
  db = await createTestDatabase();
  client = new pg.Client({ connectionString: db.url });
  await client.connect();
  prisma = createPrismaClient({ connectionString: db.url });
  staffId = (await prisma.staff.create({ data: { displayName: 'catalogue (test)' } })).id;
  categoryId = (
    await prisma.serviceCategory.create({
      data: { slug: 'test-category', name: 'Category (test)' },
    })
  ).id;
});

afterAll(async () => {
  await prisma?.$disconnect();
  await client?.end();
  await db?.drop();
});

describe('enums', () => {
  it('match the Prisma enums value for value', async () => {
    const values = async (type: string) =>
      (
        await client.query<{ v: string }>(`SELECT unnest(enum_range(NULL::${type}))::text AS v`)
      ).rows.map((r) => r.v);
    expect(await values('service_price_type')).toEqual(Object.values(ServicePriceType));
    expect(await values('availability_exception_kind')).toEqual(
      Object.values(AvailabilityExceptionKind),
    );
  });
});

describe('business_profile', () => {
  const insert = (over: Partial<Record<string, number | null | string>> = {}) => {
    const row = {
      id: 1,
      min_notice_minutes: 60,
      booking_horizon_days: 30,
      slot_granularity_minutes: 15,
      daily_cap: null,
      ...over,
    };
    return client.query(
      `INSERT INTO business_profile (id, min_notice_minutes, booking_horizon_days, slot_granularity_minutes, daily_cap)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        row.id,
        row.min_notice_minutes,
        row.booking_horizon_days,
        row.slot_granularity_minutes,
        row.daily_cap,
      ],
    );
  };

  beforeEach(async () => {
    await client.query('DELETE FROM business_profile');
  });

  it('defaults the time zone to Asia/Kolkata and allows a missing daily cap', async () => {
    await insert();
    const { rows } = await client.query('SELECT timezone, daily_cap FROM business_profile');
    expect(rows).toEqual([{ timezone: 'Asia/Kolkata', daily_cap: null }]);
  });

  it('is a singleton: only id 1 is allowed, and only once', async () => {
    await expect(insert({ id: 2 })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'business_profile_singleton_check',
    });
    await insert();
    await expect(insert()).rejects.toMatchObject({ code: UNIQUE_VIOLATION });
  });

  it.each([
    ['negative minimum notice', { min_notice_minutes: -1 }, 'business_profile_min_notice_check'],
    ['negative booking horizon', { booking_horizon_days: -1 }, 'business_profile_horizon_check'],
    [
      'zero slot granularity',
      { slot_granularity_minutes: 0 },
      'business_profile_granularity_check',
    ],
    [
      'negative slot granularity',
      { slot_granularity_minutes: -15 },
      'business_profile_granularity_check',
    ],
    ['zero daily cap', { daily_cap: 0 }, 'business_profile_daily_cap_check'],
    ['negative daily cap', { daily_cap: -2 }, 'business_profile_daily_cap_check'],
  ])('rejects %s', async (_label, over, constraint) => {
    await expect(insert(over)).rejects.toMatchObject({ code: CHECK_VIOLATION, constraint });
  });

  it('rejects a blank time zone', async () => {
    await expect(
      client.query(
        `INSERT INTO business_profile (id, timezone, min_notice_minutes, booking_horizon_days, slot_granularity_minutes)
         VALUES (1, '  ', 0, 1, 15)`,
      ),
    ).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'business_profile_timezone_check',
    });
  });

  it('accepts zero minimum notice, a zero-day horizon and a positive daily cap', async () => {
    await expect(
      insert({ min_notice_minutes: 0, booking_horizon_days: 0, daily_cap: 1 }),
    ).resolves.toBeDefined();
  });
});

describe('service', () => {
  let counter = 0;
  const insert = (
    priceType: string,
    min: number | null,
    max: number | null,
    over: { duration?: number; buffer?: number; slug?: string; category?: string } = {},
  ) =>
    client.query(
      `INSERT INTO service (id, category_id, slug, name, summary, price_type, price_min_paise, price_max_paise,
                            duration_minutes, buffer_minutes)
       VALUES (gen_random_uuid(), $1, $2, 'Service (test)', 'Summary (test)', $3::service_price_type, $4, $5, $6, $7)`,
      [
        over.category ?? categoryId,
        over.slug ?? `svc-${(counter += 1)}`,
        priceType,
        min,
        max,
        over.duration ?? 60,
        over.buffer ?? 0,
      ],
    );

  it.each([
    ['FIXED', 100_000, 100_000],
    ['FIXED', 0, 0],
    ['FROM', 100_000, null],
    ['RANGE', 100_000, 200_000],
    ['RANGE', 100_000, 100_000],
    ['CONSULTATION', null, null],
  ])('accepts a %s price with min %s and max %s', async (type, min, max) => {
    await expect(insert(type, min, max)).resolves.toBeDefined();
  });

  it.each([
    ['FIXED', 100_000, null],
    ['FIXED', 100_000, 200_000],
    ['FIXED', null, null],
    ['FROM', null, null],
    ['FROM', 100_000, 200_000],
    ['FROM', null, 200_000],
    ['RANGE', 100_000, null],
    ['RANGE', null, 200_000],
    ['RANGE', 200_000, 100_000],
    ['CONSULTATION', 100_000, null],
    ['CONSULTATION', null, 100_000],
    ['FROM', -1, null],
    ['RANGE', 0, -5],
  ])('rejects a %s price with min %s and max %s', async (type, min, max) => {
    await expect(insert(type, min, max)).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'service_price_consistency_check',
    });
  });

  it('requires a positive duration and a non-negative buffer', async () => {
    await expect(insert('CONSULTATION', null, null, { duration: 0 })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'service_duration_minutes_check',
    });
    await expect(insert('CONSULTATION', null, null, { duration: -30 })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'service_duration_minutes_check',
    });
    await expect(insert('CONSULTATION', null, null, { buffer: -1 })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'service_buffer_minutes_check',
    });
    await expect(insert('CONSULTATION', null, null, { buffer: 0 })).resolves.toBeDefined();
  });

  it('has unique slugs and requires an existing category', async () => {
    await insert('CONSULTATION', null, null, { slug: 'unique-slug' });
    await expect(insert('CONSULTATION', null, null, { slug: 'unique-slug' })).rejects.toMatchObject(
      {
        code: UNIQUE_VIOLATION,
        constraint: 'service_slug_key',
      },
    );
    await expect(
      insert('CONSULTATION', null, null, { category: '00000000-0000-7000-8000-00000000dead' }),
    ).rejects.toMatchObject({ code: FOREIGN_KEY_VIOLATION });
  });

  it('round-trips through Prisma, defaulting price factors to an empty list', async () => {
    const created = await prisma.service.create({
      data: {
        categoryId,
        slug: 'prisma-roundtrip',
        name: 'Service (test)',
        summary: 'Summary (test)',
        priceType: 'CONSULTATION',
        durationMinutes: 45,
      },
    });
    expect(created.priceFactors).toEqual([]);
    expect(created.bufferMinutes).toBe(0);
    expect(created.isVisible).toBe(true);
    const withFactors = await prisma.service.create({
      data: {
        categoryId,
        slug: 'prisma-factors',
        name: 'Service (test)',
        summary: 'Summary (test)',
        priceType: 'FROM',
        priceMinPaise: 5000,
        priceFactors: ['length', 'density'],
        durationMinutes: 45,
      },
    });
    expect(withFactors.priceFactors).toEqual(['length', 'density']);
  });
});

describe('availability_rule', () => {
  const insert = (
    weekday: number,
    start: string,
    end: string,
    validFrom: string | null = null,
    validTo: string | null = null,
    staff = staffId,
  ) =>
    client.query(
      `INSERT INTO availability_rule (id, staff_id, weekday, start_local, end_local, valid_from, valid_to)
       VALUES (gen_random_uuid(), $1, $2, $3::time, $4::time, $5::date, $6::date)`,
      [staff, weekday, start, end, validFrom, validTo],
    );

  it.each([-1, 7, 100])('rejects weekday %s', async (weekday) => {
    await expect(insert(weekday, '10:00', '18:00')).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'availability_rule_weekday_check',
    });
  });

  it.each([0, 1, 6])('accepts weekday %s', async (weekday) => {
    await expect(insert(weekday, '10:00', '18:00')).resolves.toBeDefined();
  });

  it('rejects a window that ends at or before it starts', async () => {
    for (const [start, end] of [
      ['10:00', '10:00'],
      ['18:00', '10:00'],
    ] as const) {
      await expect(insert(1, start, end)).rejects.toMatchObject({
        code: CHECK_VIOLATION,
        constraint: 'availability_rule_time_order_check',
      });
    }
  });

  it('allows several windows on one weekday (breaks) and validity ranges', async () => {
    await insert(3, '10:00', '13:00');
    await insert(3, '14:00', '18:00');
    await expect(insert(3, '09:00', '10:00', '2027-01-01', '2027-01-01')).resolves.toBeDefined();
    await expect(insert(3, '09:00', '10:00', '2027-02-01', '2027-01-01')).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'availability_rule_validity_check',
    });
    await expect(insert(3, '09:00', '10:00', null, '2027-01-01')).resolves.toBeDefined();
  });

  it('requires an existing stylist', async () => {
    await expect(
      insert(1, '10:00', '18:00', null, null, '00000000-0000-7000-8000-00000000dead'),
    ).rejects.toMatchObject({
      code: FOREIGN_KEY_VIOLATION,
    });
  });

  it('maps time and date columns to UTC-based Date values through Prisma', async () => {
    const row = await prisma.availabilityRule.create({
      data: {
        staffId,
        weekday: 2,
        startLocal: new Date('1970-01-01T10:30:00.000Z'),
        endLocal: new Date('1970-01-01T13:00:00.000Z'),
        validFrom: new Date('2027-03-04T00:00:00.000Z'),
      },
    });
    const read = await prisma.availabilityRule.findUniqueOrThrow({ where: { id: row.id } });
    // The repository layer relies on exactly this mapping (see scheduling/data).
    expect(read.startLocal.toISOString()).toBe('1970-01-01T10:30:00.000Z');
    expect(read.endLocal.toISOString()).toBe('1970-01-01T13:00:00.000Z');
    expect(read.validFrom?.toISOString()).toBe('2027-03-04T00:00:00.000Z');
    expect(read.validTo).toBeNull();
  });
});

describe('availability_exception', () => {
  const insert = (
    date: string,
    kind: string,
    start: string | null = null,
    end: string | null = null,
  ) =>
    client.query(
      `INSERT INTO availability_exception (id, staff_id, local_date, kind, start_local, end_local)
       VALUES (gen_random_uuid(), $1, $2::date, $3::availability_exception_kind, $4::time, $5::time)`,
      [staffId, date, kind, start, end],
    );

  it('accepts a whole-day closure and a part-day closure', async () => {
    await expect(insert('2027-01-26', 'CLOSED')).resolves.toBeDefined();
    await expect(insert('2027-01-27', 'CLOSED', '12:00', '14:00')).resolves.toBeDefined();
  });

  it('requires times for extra hours', async () => {
    await expect(insert('2027-02-01', 'EXTRA_HOURS', '10:00', '12:00')).resolves.toBeDefined();
    await expect(insert('2027-02-02', 'EXTRA_HOURS')).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'availability_exception_times_check',
    });
    await expect(insert('2027-02-03', 'EXTRA_HOURS', '10:00', null)).rejects.toMatchObject({
      code: CHECK_VIOLATION,
    });
  });

  it('rejects times that end at or before they start, and a closure with only one time', async () => {
    await expect(insert('2027-03-01', 'CLOSED', '14:00', '12:00')).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'availability_exception_times_check',
    });
    await expect(insert('2027-03-02', 'EXTRA_HOURS', '10:00', '10:00')).rejects.toMatchObject({
      code: CHECK_VIOLATION,
    });
    await expect(insert('2027-03-03', 'CLOSED', '12:00', null)).rejects.toMatchObject({
      code: CHECK_VIOLATION,
    });
  });

  it('is unique per stylist, date, kind and start time', async () => {
    await insert('2027-04-01', 'CLOSED', '09:00', '10:00');
    await expect(insert('2027-04-01', 'CLOSED', '09:00', '11:00')).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'availability_exception_staff_local_date_kind_start_key',
    });
    await expect(insert('2027-04-01', 'CLOSED', '12:00', '13:00')).resolves.toBeDefined();
    await expect(insert('2027-04-01', 'EXTRA_HOURS', '09:00', '10:00')).resolves.toBeDefined();
  });
});
