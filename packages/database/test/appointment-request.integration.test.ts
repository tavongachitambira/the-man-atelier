import { createHash, randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  AppointmentStatus,
  createPrismaClient,
  OutboxEventStatus,
  ServicePriceType,
  type PrismaClient,
} from '../src';
import {
  CHECK_VIOLATION,
  createTestDatabase,
  FOREIGN_KEY_VIOLATION,
  RESTRICT_VIOLATION,
  UNIQUE_VIOLATION,
  type TestDatabase,
} from '../src/testing';

// Slice 2, part 1: the guest appointment request tables (docs/06-database/database-schema.md). This is the
// data-level half of TC-BKG-001 (a request is stored as REQUESTED) and TC-NTF-001 (an effect is enqueued once).
// Each constraint exists by name and behaves as documented; the Prisma client reads and writes the whole
// aggregate (which also guards the hand-written migration against column or type mistakes, besides CI's drift
// check). A request never touches the calendar (BR-BKG-001), so no overlap test lives here.

let db: TestDatabase;
let client: pg.Client;
let prisma: PrismaClient;
let staffId: string;
let serviceId: string;
let counter = 0;

const FAR_FUTURE = new Date('2099-01-01T00:00:00Z');
const LONG_AGO = new Date('2000-01-01T00:00:00Z');

/** Inserts one row with raw SQL so that invalid values reach the database untouched. */
async function insert(table: string, row: Record<string, unknown>) {
  const columns = Object.keys(row);
  return client.query(
    `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(', ')})
     VALUES (${columns.map((_c, i) => `$${i + 1}`).join(', ')})`,
    Object.values(row),
  );
}

async function newCustomer(over: Record<string, unknown> = {}): Promise<string> {
  const id = randomUUID();
  counter += 1;
  await insert('customer', {
    id,
    name: 'Guest (test)',
    email: `guest${counter}@example.test`,
    phone_e164: '+919876543210',
    ...over,
  });
  return id;
}

async function newAppointment(
  customerId: string,
  over: Record<string, unknown> = {},
): Promise<string> {
  const id = randomUUID();
  counter += 1;
  await insert('appointment', {
    id,
    public_ref: `TEST-${String(counter).padStart(4, '0')}`,
    customer_id: customerId,
    staff_id: staffId,
    reply_by: FAR_FUTURE,
    total_duration_minutes: 60,
    idempotency_key: `key-${randomUUID()}`,
    request_hash: 'f'.repeat(64),
    ...over,
  });
  return id;
}

const serviceLine = (appointmentId: string, over: Record<string, unknown> = {}) => ({
  appointment_id: appointmentId,
  position: 1,
  service_id: serviceId,
  name: 'Haircut (test)',
  price_type: 'FIXED',
  price_min_paise: 50_000,
  price_max_paise: 50_000,
  duration_minutes: 45,
  buffer_minutes: 15,
  ...over,
});

const manageToken = (appointmentId: string, over: Record<string, unknown> = {}) => ({
  id: randomUUID(),
  appointment_id: appointmentId,
  token_hash: 'a'.repeat(64),
  expires_at: FAR_FUTURE,
  ...over,
});

const outboxEvent = (over: Record<string, unknown> = {}) => {
  counter += 1;
  return {
    id: randomUUID(),
    type: 'appointment.request.acknowledge',
    aggregate_id: randomUUID(),
    payload: JSON.stringify({ appointmentId: randomUUID() }),
    dedupe_key: `outbox-${counter}`,
    ...over,
  };
};

beforeAll(async () => {
  db = await createTestDatabase();
  client = new pg.Client({ connectionString: db.url });
  await client.connect();
  prisma = createPrismaClient({ connectionString: db.url });
  staffId = (await prisma.staff.create({ data: { displayName: 'request (test)' } })).id;
  const category = await prisma.serviceCategory.create({
    data: { slug: 'request-test', name: 'Category (test)' },
  });
  serviceId = (
    await prisma.service.create({
      data: {
        categoryId: category.id,
        slug: 'request-test-haircut',
        name: 'Haircut (test)',
        summary: 'A haircut for the request tests',
        priceType: ServicePriceType.FIXED,
        priceMinPaise: 50_000,
        priceMaxPaise: 50_000,
        durationMinutes: 45,
        bufferMinutes: 15,
      },
    })
  ).id;
});

afterAll(async () => {
  await prisma?.$disconnect();
  await client?.end();
  await db?.drop();
});

describe('enums', () => {
  const values = async (type: string) =>
    (
      await client.query<{ v: string }>(`SELECT unnest(enum_range(NULL::${type}))::text AS v`)
    ).rows.map((r) => r.v);

  it('appointment_status lists the documented states and matches the Prisma enum', async () => {
    const documented = [
      'REQUESTED',
      'COUNTER_OFFERED',
      'APPROVED',
      'REJECTED',
      'EXPIRED',
      'CANCELLED',
      'RESCHEDULED',
      'COMPLETED',
      'NO_SHOW',
    ];
    expect(await values('appointment_status')).toEqual(documented);
    expect(Object.values(AppointmentStatus)).toEqual(documented);
  });

  it('outbox_event_status lists the documented states and matches the Prisma enum', async () => {
    const documented = ['PENDING', 'PROCESSING', 'DONE', 'FAILED'];
    expect(await values('outbox_event_status')).toEqual(documented);
    expect(Object.values(OutboxEventStatus)).toEqual(documented);
  });
});

describe('constraints and indexes exist under their documented names', () => {
  const constraints = [
    'customer_name_check',
    'customer_email_check',
    'customer_phone_e164_check',
    'customer_seen_order_check',
    'appointment_public_ref_check',
    'appointment_idempotency_key_check',
    'appointment_total_duration_check',
    'appointment_estimate_check',
    'appointment_reply_by_check',
    'appointment_version_check',
    'appointment_request_hash_check',
    'rate_limit_bucket_key_check',
    'rate_limit_bucket_tokens_check',
    'appointment_service_position_check',
    'appointment_service_name_check',
    'appointment_service_duration_check',
    'appointment_service_buffer_check',
    'appointment_service_price_consistency_check',
    'appointment_preference_rank_check',
    'manage_token_hash_check',
    'manage_token_expiry_check',
    'outbox_event_type_check',
    'outbox_event_dedupe_key_check',
    'outbox_event_payload_check',
    'outbox_event_attempts_check',
    'schedule_entry_appointment_id_fkey',
    'appointment_customer_id_fkey',
    'appointment_staff_id_fkey',
    'appointment_service_appointment_id_fkey',
    'appointment_service_service_id_fkey',
    'appointment_preference_appointment_id_fkey',
    'manage_token_appointment_id_fkey',
  ];
  const indexes = [
    'customer_email_key',
    'appointment_public_ref_key',
    'appointment_idempotency_key_key',
    'appointment_status_reply_by_idx',
    'appointment_customer_id_created_at_idx',
    'manage_token_token_hash_key',
    'manage_token_appointment_id_idx',
    'outbox_event_dedupe_key_key',
    'outbox_event_status_next_attempt_at_idx',
    'rate_limit_bucket_refilled_at_idx',
  ];

  it('has every constraint', async () => {
    const { rows } = await client.query<{ conname: string }>(
      'SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])',
      [constraints],
    );
    const found = new Set(rows.map((r) => r.conname));
    expect(constraints.filter((name) => !found.has(name))).toEqual([]);
  });

  it('has every index', async () => {
    const { rows } = await client.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND indexname = ANY($1::text[])`,
      [indexes],
    );
    const found = new Set(rows.map((r) => r.indexname));
    expect(indexes.filter((name) => !found.has(name))).toEqual([]);
  });
});

describe('customer', () => {
  it('is one customer per address whatever the letter case (citext)', async () => {
    await newCustomer({ email: 'Anita.Case@Example.test' });
    await expect(newCustomer({ email: 'anita.case@example.TEST' })).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'customer_email_key',
    });
  });

  it.each(['+919876543210', '+14155552671', '+442071838750'])(
    'accepts the number %s',
    async (n) => {
      await expect(newCustomer({ phone_e164: n })).resolves.toEqual(expect.any(String));
    },
  );

  it.each([
    ['no plus sign', '9876543210'],
    ['a leading zero after the plus', '+0123456789'],
    ['spaces', '+91 98765 43210'],
    ['letters', '+9198765abcde'],
    ['too short', '+91987'],
    ['more than fifteen digits', '+1234567890123456'],
  ])('rejects a phone number with %s', async (_label, phone) => {
    await expect(newCustomer({ phone_e164: phone })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'customer_phone_e164_check',
    });
  });

  it.each([
    ['no at sign', 'guest.example.test'],
    ['two at signs', 'a@@example.test'],
    ['a space', 'gu est@example.test'],
    ['no local part', '@example.test'],
    ['more than 254 characters', `${'a'.repeat(250)}@example.test`],
  ])('rejects an e-mail address with %s', async (_label, email) => {
    await expect(newCustomer({ email })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'customer_email_check',
    });
  });

  it('rejects a blank name and a last-seen time before the first-seen time', async () => {
    await expect(newCustomer({ name: '   ' })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'customer_name_check',
    });
    await expect(
      newCustomer({ first_seen_at: FAR_FUTURE, last_seen_at: LONG_AGO }),
    ).rejects.toMatchObject({ code: CHECK_VIOLATION, constraint: 'customer_seen_order_check' });
  });
});

describe('appointment', () => {
  it('starts as REQUESTED at version 1, unverified, and is timestamped', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    const { rows } = await client.query<{
      status: string;
      version: number;
      contact_verified_at: Date | null;
      created_at: Date;
      updated_at: Date;
    }>(
      'SELECT status, version, contact_verified_at, created_at, updated_at FROM appointment WHERE id = $1',
      [appointmentId],
    );
    expect(rows[0]).toMatchObject({ status: 'REQUESTED', version: 1, contact_verified_at: null });
    expect(rows[0]?.created_at).toBeInstanceOf(Date);
    expect(rows[0]?.updated_at).toBeInstanceOf(Date);
  });

  it('keeps a request from being created twice with the same idempotency key', async () => {
    const customerId = await newCustomer();
    const key = `retry-${randomUUID()}`;
    await newAppointment(customerId, { idempotency_key: key });
    await expect(newAppointment(customerId, { idempotency_key: key })).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'appointment_idempotency_key_key',
    });
  });

  it('keeps public references unique', async () => {
    const customerId = await newCustomer();
    await newAppointment(customerId, { public_ref: 'UNIQ-0001' });
    await expect(newAppointment(customerId, { public_ref: 'UNIQ-0001' })).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'appointment_public_ref_key',
    });
  });

  it.each([
    ['a zero booking length', { total_duration_minutes: 0 }, 'appointment_total_duration_check'],
    [
      'a negative booking length',
      { total_duration_minutes: -15 },
      'appointment_total_duration_check',
    ],
    ['a negative minimum estimate', { estimate_min_paise: -1 }, 'appointment_estimate_check'],
    [
      'a maximum estimate without a minimum',
      { estimate_max_paise: 1000 },
      'appointment_estimate_check',
    ],
    [
      'a maximum estimate below the minimum',
      { estimate_min_paise: 2000, estimate_max_paise: 1000 },
      'appointment_estimate_check',
    ],
    ['version zero', { version: 0 }, 'appointment_version_check'],
    ['a deadline before the request existed', { reply_by: LONG_AGO }, 'appointment_reply_by_check'],
    ['a too short reference', { public_ref: 'ab' }, 'appointment_public_ref_check'],
    ['a reference with a space', { public_ref: 'AB CD-123' }, 'appointment_public_ref_check'],
    ['a 33-character reference', { public_ref: 'A'.repeat(33) }, 'appointment_public_ref_check'],
    ['a blank idempotency key', { idempotency_key: '   ' }, 'appointment_idempotency_key_check'],
    [
      'a 129-character idempotency key',
      { idempotency_key: 'k'.repeat(129) },
      'appointment_idempotency_key_check',
    ],
  ])('rejects %s', async (_label, over, constraint) => {
    const customerId = await newCustomer();
    await expect(newAppointment(customerId, over)).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint,
    });
  });

  it.each([
    ['no estimate', { estimate_min_paise: null, estimate_max_paise: null }],
    ['a minimum only (a "from" price)', { estimate_min_paise: 50_000, estimate_max_paise: null }],
    ['a fixed estimate', { estimate_min_paise: 50_000, estimate_max_paise: 50_000 }],
    ['a range', { estimate_min_paise: 50_000, estimate_max_paise: 90_000 }],
  ])('accepts %s', async (_label, over) => {
    const customerId = await newCustomer();
    await expect(newAppointment(customerId, over)).resolves.toEqual(expect.any(String));
  });

  it('needs a real customer and a real stylist', async () => {
    await expect(newAppointment(randomUUID())).rejects.toMatchObject({
      code: FOREIGN_KEY_VIOLATION,
      constraint: 'appointment_customer_id_fkey',
    });
    await expect(
      newAppointment(await newCustomer(), { staff_id: randomUUID() }),
    ).rejects.toMatchObject({
      code: FOREIGN_KEY_VIOLATION,
      constraint: 'appointment_staff_id_fkey',
    });
  });

  it('cannot lose its customer while it exists', async () => {
    const customerId = await newCustomer();
    await newAppointment(customerId);
    await expect(
      client.query('DELETE FROM customer WHERE id = $1', [customerId]),
    ).rejects.toMatchObject({
      code: RESTRICT_VIOLATION,
      constraint: 'appointment_customer_id_fkey',
    });
  });
});

describe('appointment_service (the snapshot of each requested service)', () => {
  it.each([1, 2, 3])('accepts position %i', async (position) => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(
      insert('appointment_service', serviceLine(appointmentId, { position })),
    ).resolves.toBeDefined();
  });

  it.each([0, 4])(
    'rejects position %i: a request holds one to three services',
    async (position) => {
      const appointmentId = await newAppointment(await newCustomer());
      await expect(
        insert('appointment_service', serviceLine(appointmentId, { position })),
      ).rejects.toMatchObject({
        code: CHECK_VIOLATION,
        constraint: 'appointment_service_position_check',
      });
    },
  );

  it('keeps one line per position', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    await insert('appointment_service', serviceLine(appointmentId));
    await expect(insert('appointment_service', serviceLine(appointmentId))).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'appointment_service_pkey',
    });
  });

  it.each([
    ['FIXED', 50_000, 50_000],
    ['FROM', 50_000, null],
    ['RANGE', 50_000, 90_000],
    ['CONSULTATION', null, null],
  ])('accepts a %s price with minimum %s and maximum %s', async (price_type, min, max) => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(
      insert(
        'appointment_service',
        serviceLine(appointmentId, { price_type, price_min_paise: min, price_max_paise: max }),
      ),
    ).resolves.toBeDefined();
  });

  it.each([
    ['FIXED with different minimum and maximum', 'FIXED', 50_000, 90_000],
    ['FIXED with no maximum', 'FIXED', 50_000, null],
    ['FROM with a maximum', 'FROM', 50_000, 90_000],
    ['FROM with no minimum', 'FROM', null, null],
    ['RANGE with the maximum below the minimum', 'RANGE', 90_000, 50_000],
    ['CONSULTATION with a price', 'CONSULTATION', 50_000, null],
    ['a negative minimum', 'FROM', -1, null],
  ])('rejects %s', async (_label, price_type, min, max) => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(
      insert(
        'appointment_service',
        serviceLine(appointmentId, { price_type, price_min_paise: min, price_max_paise: max }),
      ),
    ).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'appointment_service_price_consistency_check',
    });
  });

  it.each([
    ['a zero duration', { duration_minutes: 0 }, 'appointment_service_duration_check'],
    ['a negative buffer', { buffer_minutes: -1 }, 'appointment_service_buffer_check'],
    ['a blank name', { name: ' ' }, 'appointment_service_name_check'],
  ])('rejects %s', async (_label, over, constraint) => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(
      insert('appointment_service', serviceLine(appointmentId, over)),
    ).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint,
    });
  });

  it('needs a real appointment and a real service, and a service in use cannot be deleted', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(insert('appointment_service', serviceLine(randomUUID()))).rejects.toMatchObject({
      code: FOREIGN_KEY_VIOLATION,
      constraint: 'appointment_service_appointment_id_fkey',
    });
    await expect(
      insert('appointment_service', serviceLine(appointmentId, { service_id: randomUUID() })),
    ).rejects.toMatchObject({
      code: FOREIGN_KEY_VIOLATION,
      constraint: 'appointment_service_service_id_fkey',
    });
    await insert('appointment_service', serviceLine(appointmentId));
    await expect(
      client.query('DELETE FROM service WHERE id = $1', [serviceId]),
    ).rejects.toMatchObject({
      code: RESTRICT_VIOLATION,
      constraint: 'appointment_service_service_id_fkey',
    });
  });
});

describe('appointment_preference (the preferred time and up to two alternates)', () => {
  const preference = (appointmentId: string, rank: number) => ({
    appointment_id: appointmentId,
    rank,
    start_at: new Date(Date.UTC(2027, 0, 11, 4 + rank, 0)),
  });

  it.each([1, 2, 3])('accepts rank %i', async (rank) => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(
      insert('appointment_preference', preference(appointmentId, rank)),
    ).resolves.toBeDefined();
  });

  it.each([0, 4])('rejects rank %i', async (rank) => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(
      insert('appointment_preference', preference(appointmentId, rank)),
    ).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'appointment_preference_rank_check',
    });
  });

  it('keeps one time per rank', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    await insert('appointment_preference', preference(appointmentId, 1));
    await expect(
      insert('appointment_preference', preference(appointmentId, 1)),
    ).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'appointment_preference_pkey',
    });
  });
});

describe('manage_token (only a hash is ever stored)', () => {
  it('stores a SHA-256 hash and defaults to unused and unrevoked', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    const row = manageToken(appointmentId, { token_hash: 'b'.repeat(64) });
    await insert('manage_token', row);
    const { rows } = await client.query(
      'SELECT last_used_at, revoked_at FROM manage_token WHERE id = $1',
      [row.id],
    );
    expect(rows).toEqual([{ last_used_at: null, revoked_at: null }]);
  });

  it.each([
    [
      'a raw url-safe token (43 characters)',
      'Zm9vYmFyLWJheg-0123456789_ABCDEFGHIJKLMNOPQRSTUV'.slice(0, 43),
    ],
    ['upper-case hex', 'A'.repeat(64)],
    ['63 characters', 'a'.repeat(63)],
    ['65 characters', 'a'.repeat(65)],
    ['non-hex characters', `${'a'.repeat(63)}g`],
  ])('rejects %s', async (_label, token_hash) => {
    const appointmentId = await newAppointment(await newCustomer());
    await expect(
      insert('manage_token', manageToken(appointmentId, { token_hash })),
    ).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'manage_token_hash_check',
    });
  });

  it('keeps hashes unique and rejects a token that expired before it was made', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    await insert('manage_token', manageToken(appointmentId, { token_hash: 'c'.repeat(64) }));
    await expect(
      insert('manage_token', manageToken(appointmentId, { token_hash: 'c'.repeat(64) })),
    ).rejects.toMatchObject({ code: UNIQUE_VIOLATION, constraint: 'manage_token_token_hash_key' });
    await expect(
      insert(
        'manage_token',
        manageToken(appointmentId, { token_hash: 'd'.repeat(64), expires_at: LONG_AGO }),
      ),
    ).rejects.toMatchObject({ code: CHECK_VIOLATION, constraint: 'manage_token_expiry_check' });
  });
});

describe('outbox_event', () => {
  it('starts PENDING with no attempts, due now, and unlocked', async () => {
    const row = outboxEvent();
    await insert('outbox_event', row);
    const { rows } = await client.query<{
      status: string;
      attempts: number;
      locked_at: Date | null;
      next_attempt_at: Date;
    }>('SELECT status, attempts, locked_at, next_attempt_at FROM outbox_event WHERE id = $1', [
      row.id,
    ]);
    expect(rows[0]).toMatchObject({ status: 'PENDING', attempts: 0, locked_at: null });
    expect(rows[0]?.next_attempt_at).toBeInstanceOf(Date);
  });

  it('enqueues one effect once: the same de-duplication key cannot be inserted twice', async () => {
    const first = outboxEvent({ dedupe_key: 'ack:once' });
    await insert('outbox_event', first);
    await expect(
      insert('outbox_event', outboxEvent({ dedupe_key: 'ack:once' })),
    ).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'outbox_event_dedupe_key_key',
    });
    // The way application code enqueues: a repeat is a no-op, not an error.
    const again = outboxEvent({ dedupe_key: 'ack:once' });
    const result = await client.query(
      `INSERT INTO outbox_event (id, type, aggregate_id, payload, dedupe_key)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (dedupe_key) DO NOTHING`,
      [again.id, again.type, again.aggregate_id, again.payload, again.dedupe_key],
    );
    expect(result.rowCount).toBe(0);
  });

  it.each([
    ['a JSON array', '[]'],
    ['a JSON string', '"text"'],
    ['a JSON number', '1'],
    ['JSON null', 'null'],
  ])('rejects %s as a payload: it must be an object', async (_label, payload) => {
    await expect(insert('outbox_event', outboxEvent({ payload }))).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'outbox_event_payload_check',
    });
  });

  it.each([
    ['a negative attempt count', { attempts: -1 }, 'outbox_event_attempts_check'],
    ['a blank type', { type: ' ' }, 'outbox_event_type_check'],
    ['a blank de-duplication key', { dedupe_key: '  ' }, 'outbox_event_dedupe_key_check'],
  ])('rejects %s', async (_label, over, constraint) => {
    await expect(insert('outbox_event', outboxEvent(over))).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint,
    });
  });
});

describe('schedule_entry.appointment_id (the foreign key that Slice 0 left open)', () => {
  const entry = (appointmentId: string | null, hour: number) => ({
    id: randomUUID(),
    staff_id: staffId,
    kind: 'APPOINTMENT',
    start_at: new Date(Date.UTC(2027, 1, 1, hour, 0)),
    end_at: new Date(Date.UTC(2027, 1, 1, hour + 1, 0)),
    appointment_id: appointmentId,
  });

  it('accepts an entry for a real appointment and refuses a second one for it', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    await insert('schedule_entry', entry(appointmentId, 4));
    await expect(insert('schedule_entry', entry(appointmentId, 8))).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'schedule_entry_appointment_id_key',
    });
  });

  it('refuses an entry for an appointment that does not exist', async () => {
    await expect(insert('schedule_entry', entry(randomUUID(), 10))).rejects.toMatchObject({
      code: FOREIGN_KEY_VIOLATION,
      constraint: 'schedule_entry_appointment_id_fkey',
    });
  });

  it('keeps an appointment that holds the calendar from being deleted', async () => {
    const appointmentId = await newAppointment(await newCustomer());
    await insert('schedule_entry', entry(appointmentId, 12));
    await expect(
      client.query('DELETE FROM appointment WHERE id = $1', [appointmentId]),
    ).rejects.toMatchObject({
      code: RESTRICT_VIOLATION,
      constraint: 'schedule_entry_appointment_id_fkey',
    });
  });
});

describe('appointment.request_hash (the fingerprint of the form)', () => {
  it.each([
    ['63 characters', 'a'.repeat(63)],
    ['65 characters', 'a'.repeat(65)],
    ['upper-case hex', 'A'.repeat(64)],
    ['non-hex characters', `${'a'.repeat(63)}g`],
    ['an e-mail address', 'asha@example.test'],
    ['empty', ''],
  ])('rejects %s', async (_label, request_hash) => {
    await expect(newAppointment(await newCustomer(), { request_hash })).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'appointment_request_hash_check',
    });
  });

  it('accepts a SHA-256 in lower-case hex, the same for different requests', async () => {
    const hash = createHash('sha256').update('a form').digest('hex');
    await expect(newAppointment(await newCustomer(), { request_hash: hash })).resolves.toEqual(
      expect.any(String),
    );
    await expect(newAppointment(await newCustomer(), { request_hash: hash })).resolves.toEqual(
      expect.any(String),
    );
  });
});

describe('rate_limit_bucket', () => {
  const bucket = (over: Record<string, unknown> = {}) => {
    counter += 1;
    return { key: `test:bucket:${counter}`, tokens: 3, refilled_at: FAR_FUTURE, ...over };
  };

  it.each([0, 0.25, 3, 1e9])('accepts %s tokens, fractions included', async (tokens) => {
    await expect(insert('rate_limit_bucket', bucket({ tokens }))).resolves.toBeDefined();
  });

  it.each([
    ['a negative count', -0.001],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
  ])('rejects %s', async (_label, tokens) => {
    await expect(insert('rate_limit_bucket', bucket({ tokens }))).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'rate_limit_bucket_tokens_check',
    });
  });

  it.each([
    ['a blank key', '  '],
    ['a 201-character key', 'k'.repeat(201)],
  ])('rejects %s', async (_label, key) => {
    await expect(insert('rate_limit_bucket', bucket({ key }))).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'rate_limit_bucket_key_check',
    });
  });

  it('has one bucket per key', async () => {
    const row = bucket();
    await insert('rate_limit_bucket', row);
    await expect(insert('rate_limit_bucket', row)).rejects.toMatchObject({
      code: UNIQUE_VIOLATION,
      constraint: 'rate_limit_bucket_pkey',
    });
  });
});

describe('the whole request through the Prisma client', () => {
  it('writes and reads back a request with three services, three times and a token, and cascades on delete', async () => {
    counter += 1;
    const created = await prisma.appointment.create({
      data: {
        publicRef: `PRIS-${counter}`,
        idempotencyKey: `prisma-${randomUUID()}`,
        requestHash: 'f'.repeat(64),
        replyBy: FAR_FUTURE,
        totalDurationMinutes: 180,
        estimateMinPaise: 150_000,
        estimateMaxPaise: 150_000,
        customer: {
          create: {
            name: 'Prisma Guest (test)',
            email: `prisma${counter}@example.test`,
            phoneE164: '+919876500000',
          },
        },
        staff: { connect: { id: staffId } },
        services: {
          create: [1, 2, 3].map((position) => ({
            position,
            serviceId,
            name: `Haircut ${position} (test)`,
            priceType: ServicePriceType.FIXED,
            priceMinPaise: 50_000,
            priceMaxPaise: 50_000,
            durationMinutes: 45,
            bufferMinutes: 15,
          })),
        },
        preferences: {
          create: [1, 2, 3].map((rank) => ({
            rank,
            startAt: new Date(Date.UTC(2027, 0, 12, 3 + rank)),
          })),
        },
        manageTokens: { create: { tokenHash: 'e'.repeat(64), expiresAt: FAR_FUTURE } },
      },
    });
    const read = await prisma.appointment.findUniqueOrThrow({
      where: { id: created.id },
      include: {
        customer: true,
        services: true,
        preferences: true,
        manageTokens: true,
        scheduleEntry: true,
      },
    });
    expect(read).toMatchObject({
      status: AppointmentStatus.REQUESTED,
      version: 1,
      scheduleEntry: null,
    });
    expect(read.services.map((s) => s.position).sort()).toEqual([1, 2, 3]);
    expect(read.preferences.map((p) => p.rank).sort()).toEqual([1, 2, 3]);
    expect(read.manageTokens).toHaveLength(1);
    expect(read.customer.email).toBe(`prisma${counter}@example.test`);

    await prisma.outboxEvent.create({
      data: {
        type: 'appointment.request.acknowledge',
        aggregateId: created.id,
        payload: { appointmentId: created.id },
        dedupeKey: `ack:${created.id}`,
      },
    });
    expect(
      (await prisma.outboxEvent.findUniqueOrThrow({ where: { dedupeKey: `ack:${created.id}` } }))
        .status,
    ).toBe(OutboxEventStatus.PENDING);

    await prisma.appointment.delete({ where: { id: created.id } });
    const left = await client.query<{ n: string }>(
      `SELECT (SELECT count(*) FROM appointment_service WHERE appointment_id = $1)
            + (SELECT count(*) FROM appointment_preference WHERE appointment_id = $1)
            + (SELECT count(*) FROM manage_token WHERE appointment_id = $1) AS n`,
      [created.id],
    );
    expect(left.rows[0]?.n).toBe('0');
  });
});
