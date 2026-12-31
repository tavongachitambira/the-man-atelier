import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPrismaClient, type PrismaClient } from '../src';
import {
  createTestDatabase,
  DEADLOCK_DETECTED,
  EXCLUSION_VIOLATION,
  hasSqlState,
  type TestDatabase,
} from '../src/testing';
import { at, runOverlappingBurst } from './support/burst';
import { waitFor } from './support/wait-for';

// Overlap and concurrency suite (docs/09-testing-and-quality/integration-testing.md §2, ADR-0006).
// Real PostgreSQL, migrations applied from scratch, no sleeps.

const BURST = 12;

let db: TestDatabase;
let prisma: PrismaClient;

const newStaff = async (label: string) =>
  (await prisma.staff.create({ data: { displayName: `${label} (test)` } })).id;

const insertBlock = (staffId: string, startMinute: number, endMinute: number) =>
  prisma.scheduleEntry.create({
    data: { staffId, kind: 'BLOCK', startAt: at(startMinute), endAt: at(endMinute) },
  });

beforeAll(async () => {
  db = await createTestDatabase();
  prisma = createPrismaClient({ connectionString: db.url, maxConnections: BURST + 2 });
});

afterAll(async () => {
  await prisma?.$disconnect();
  await db?.drop();
});

describe('overlapping ACTIVE entries for one staff member', () => {
  it(`lets exactly one of ${BURST} simultaneous inserts win and refuses the rest`, async () => {
    const staffId = await newStaff('burst');

    const { fulfilled, rejected } = await runOverlappingBurst(prisma, staffId, BURST);

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(BURST - 1);
    // PostgreSQL checks an exclusion constraint after inserting, so two simultaneous writers can end up
    // waiting on each other; one is then refused as a deadlock instead. Either way it stored nothing.
    for (const failure of rejected) {
      const refused =
        hasSqlState(failure.reason, EXCLUSION_VIOLATION) ||
        hasSqlState(failure.reason, DEADLOCK_DETECTED);
      expect(refused, String(failure.reason)).toBe(true);
    }
    expect(await prisma.scheduleEntry.count({ where: { staffId } })).toBe(1);
  });

  it('blocks a second writer on the first uncommitted entry, then fails it once the first commits', async () => {
    const staffId = await newStaff('barrier-commit');
    const first = new pg.Client({ connectionString: db.url });
    const second = new pg.Client({ connectionString: db.url });
    const observer = new pg.Client({ connectionString: db.url });
    await Promise.all([first.connect(), second.connect(), observer.connect()]);
    const insert = `INSERT INTO schedule_entry (id, staff_id, kind, start_at, end_at)
                    VALUES (gen_random_uuid(), $1, 'BLOCK', $2, $3)`;
    try {
      await first.query('BEGIN');
      await first.query(insert, [staffId, at(0), at(60)]);

      await second.query('BEGIN');
      const secondPid = (await second.query<{ pid: number }>('SELECT pg_backend_pid() AS pid'))
        .rows[0]?.pid as number;
      let secondSettled = false;
      const secondOutcome = second.query(insert, [staffId, at(30), at(90)]).then(
        () => 'inserted' as const,
        (error: unknown) => error,
      );
      void secondOutcome.then(() => (secondSettled = true));

      // Barrier: wait until the database reports the second writer is waiting on a lock.
      await waitFor(
        async () =>
          (
            await observer.query(
              `SELECT 1 FROM pg_stat_activity WHERE pid = $1 AND wait_event_type = 'Lock'`,
              [secondPid],
            )
          ).rowCount === 1,
      );
      expect(secondSettled).toBe(false);

      await first.query('COMMIT');
      const outcome = await secondOutcome;

      expect(outcome).not.toBe('inserted');
      expect(hasSqlState(outcome, EXCLUSION_VIOLATION)).toBe(true);
      await second.query('ROLLBACK');
    } finally {
      await Promise.all([first.end(), second.end(), observer.end()]);
    }
    expect(await prisma.scheduleEntry.count({ where: { staffId } })).toBe(1);
  });

  it('lets the waiting writer proceed when the first transaction rolls back', async () => {
    const staffId = await newStaff('barrier-rollback');
    const first = new pg.Client({ connectionString: db.url });
    const second = new pg.Client({ connectionString: db.url });
    const observer = new pg.Client({ connectionString: db.url });
    await Promise.all([first.connect(), second.connect(), observer.connect()]);
    const insert = `INSERT INTO schedule_entry (id, staff_id, kind, start_at, end_at)
                    VALUES (gen_random_uuid(), $1, 'BLOCK', $2, $3)`;
    try {
      await first.query('BEGIN');
      await first.query(insert, [staffId, at(0), at(60)]);
      await second.query('BEGIN');
      const secondPid = (await second.query<{ pid: number }>('SELECT pg_backend_pid() AS pid'))
        .rows[0]?.pid as number;
      const secondInsert = second.query(insert, [staffId, at(30), at(90)]);
      await waitFor(
        async () =>
          (
            await observer.query(
              `SELECT 1 FROM pg_stat_activity WHERE pid = $1 AND wait_event_type = 'Lock'`,
              [secondPid],
            )
          ).rowCount === 1,
      );

      await first.query('ROLLBACK');
      await secondInsert;
      await second.query('COMMIT');
    } finally {
      await Promise.all([first.end(), second.end(), observer.end()]);
    }
    const rows = await prisma.scheduleEntry.findMany({ where: { staffId } });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.startAt).toEqual(at(30));
  });

  it('treats ranges as half-open: an entry ending at 10:00 and one starting at 10:00 do not conflict', async () => {
    const staffId = await newStaff('adjacent');
    await insertBlock(staffId, 0, 60);
    await expect(insertBlock(staffId, 60, 120)).resolves.toBeDefined();
    await expect(insertBlock(staffId, 59, 61)).rejects.toSatisfy((error: unknown) =>
      hasSqlState(error, EXCLUSION_VIOLATION),
    );
  });

  it('allows the same time slot for different staff members', async () => {
    const [a, b] = [await newStaff('stylist-a'), await newStaff('stylist-b')];
    await insertBlock(a, 0, 60);
    await expect(insertBlock(b, 0, 60)).resolves.toBeDefined();
  });

  it('ignores RELEASED entries, and refuses to re-activate one that would now overlap', async () => {
    const staffId = await newStaff('released');
    const original = await insertBlock(staffId, 0, 60);
    await prisma.scheduleEntry.update({ where: { id: original.id }, data: { status: 'RELEASED' } });

    const replacement = await insertBlock(staffId, 0, 60);
    expect(replacement.status).toBe('ACTIVE');

    await expect(
      prisma.scheduleEntry.update({ where: { id: original.id }, data: { status: 'ACTIVE' } }),
    ).rejects.toSatisfy((error: unknown) => hasSqlState(error, EXCLUSION_VIOLATION));
  });
});

describe('negative control: the burst test can fail', () => {
  it('without the constraint, simultaneous overlapping inserts all succeed', async () => {
    const control = await createTestDatabase();
    const controlPrisma = createPrismaClient({
      connectionString: control.url,
      maxConnections: BURST + 2,
    });
    try {
      const admin = new pg.Client({ connectionString: control.url });
      await admin.connect();
      await admin.query('ALTER TABLE schedule_entry DROP CONSTRAINT schedule_entry_no_overlap');
      await admin.end();

      const staffId = (
        await controlPrisma.staff.create({ data: { displayName: 'control (test)' } })
      ).id;
      const { fulfilled } = await runOverlappingBurst(controlPrisma, staffId, BURST);

      // If this ever equals 1, the constraint was not what made the real test pass.
      expect(fulfilled.length).toBeGreaterThan(1);
      expect(fulfilled).toHaveLength(BURST);
    } finally {
      await controlPrisma.$disconnect();
      await control.drop();
    }
  });
});
