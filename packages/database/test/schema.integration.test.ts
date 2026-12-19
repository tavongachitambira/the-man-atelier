import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPrismaClient, type PrismaClient } from '../src';
import {
  CHECK_VIOLATION,
  createTestDatabase,
  FOREIGN_KEY_VIOLATION,
  RESTRICT_VIOLATION,
  type TestDatabase,
} from '../src/testing';
import { at } from './support/burst';

// Schema tests: the database objects Prisma cannot model exist and behave as documented
// (docs/06-database/data-integrity-and-migrations.md §1: "schema test asserting the constraint exists").

let db: TestDatabase;
let client: pg.Client;
let prisma: PrismaClient;
let staffId: string;

beforeAll(async () => {
  db = await createTestDatabase();
  client = new pg.Client({ connectionString: db.url });
  await client.connect();
  prisma = createPrismaClient({ connectionString: db.url });
  staffId = (await prisma.staff.create({ data: { displayName: 'schema (test)' } })).id;
});

afterAll(async () => {
  await prisma?.$disconnect();
  await client?.end();
  await db?.drop();
});

const insertEntry = (
  kind: 'APPOINTMENT' | 'BLOCK',
  start: Date,
  end: Date,
  appointmentId: string | null,
) =>
  client.query(
    `INSERT INTO schedule_entry (id, staff_id, kind, start_at, end_at, appointment_id)
     VALUES (gen_random_uuid(), $1, $2::schedule_entry_kind, $3, $4, $5)`,
    [staffId, kind, start, end, appointmentId],
  );

describe('schedule_entry overlap constraint (ADR-0006)', () => {
  it('has the btree_gist extension installed', async () => {
    const { rows } = await client.query(`SELECT 1 FROM pg_extension WHERE extname = 'btree_gist'`);
    expect(rows).toHaveLength(1);
  });

  it('has exactly one exclusion constraint, named schedule_entry_no_overlap, with the documented definition', async () => {
    const { rows } = await client.query<{
      conname: string;
      convalidated: boolean;
      definition: string;
    }>(
      `SELECT conname, convalidated, pg_get_constraintdef(oid) AS definition
         FROM pg_constraint
        WHERE conrelid = 'schedule_entry'::regclass AND contype = 'x'`,
    );
    expect(rows).toHaveLength(1);
    const [constraint] = rows;
    expect(constraint?.conname).toBe('schedule_entry_no_overlap');
    expect(constraint?.convalidated).toBe(true);
    const definition = String(constraint?.definition).replace(/\s+/g, ' ');
    expect(definition).toContain('EXCLUDE USING gist');
    expect(definition).toContain('staff_id WITH =');
    expect(definition).toContain("tstzrange(start_at, end_at, '[)'::text) WITH &&");
    expect(definition).toContain("status = 'ACTIVE'");
  });
});

describe('schedule_entry check constraints', () => {
  it('rejects an entry that ends at or before its start', async () => {
    await expect(insertEntry('BLOCK', at(60), at(60), null)).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'schedule_entry_end_after_start_check',
    });
    await expect(insertEntry('BLOCK', at(60), at(0), null)).rejects.toMatchObject({
      code: CHECK_VIOLATION,
    });
  });

  it('requires an appointment id for APPOINTMENT entries but not for BLOCK entries', async () => {
    await expect(insertEntry('APPOINTMENT', at(1000), at(1060), null)).rejects.toMatchObject({
      code: CHECK_VIOLATION,
      constraint: 'schedule_entry_appointment_requires_id_check',
    });
    await expect(insertEntry('BLOCK', at(2000), at(2060), null)).resolves.toBeDefined();
  });
});

describe('schema shape', () => {
  it('restricts deleting a staff member who still has schedule entries', async () => {
    await expect(client.query('DELETE FROM staff WHERE id = $1', [staffId])).rejects.toMatchObject({
      code: RESTRICT_VIOLATION,
    });
  });

  it('rejects a schedule entry for a staff member that does not exist', async () => {
    await expect(
      client.query(
        `INSERT INTO schedule_entry (id, staff_id, kind, start_at, end_at)
         VALUES (gen_random_uuid(), gen_random_uuid(), 'BLOCK', $1, $2)`,
        [at(5000), at(5060)],
      ),
    ).rejects.toMatchObject({ code: FOREIGN_KEY_VIOLATION });
  });

  it('uses uuid primary keys and timestamptz instants (ADR-0011)', async () => {
    const { rows } = await client.query<{
      table_name: string;
      column_name: string;
      data_type: string;
    }>(
      `SELECT table_name, column_name, data_type
         FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name IN ('staff', 'schedule_entry')
          AND column_name IN ('id', 'staff_id', 'start_at', 'end_at', 'created_at', 'updated_at')`,
    );
    const types = new Map(
      rows.map((row) => [`${row.table_name}.${row.column_name}`, row.data_type]),
    );
    for (const key of ['staff.id', 'schedule_entry.id', 'schedule_entry.staff_id']) {
      expect(types.get(key), key).toBe('uuid');
    }
    for (const key of [
      'schedule_entry.start_at',
      'schedule_entry.end_at',
      'staff.created_at',
      'schedule_entry.updated_at',
    ]) {
      expect(types.get(key), key).toBe('timestamp with time zone');
    }
  });

  it('generates version 7 (time-ordered) ids from Prisma', async () => {
    const created = await prisma.staff.create({ data: { displayName: 'v7 (test)' } });
    expect(created.id[14]).toBe('7');
  });
});
