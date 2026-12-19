import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from '../src/testing';

// The seed is DEV DEFAULT data (prisma/dev-defaults.ts). Running it against a migrated database proves the
// placeholder rows satisfy every constraint, that it is idempotent, and that it refuses to run by accident.

const run = promisify(execFile);
const packageRoot = fileURLToPath(new URL('..', import.meta.url));

let db: TestDatabase;
let client: pg.Client;

const seed = (env: Record<string, string | undefined>) =>
  run('node', ['--import', 'tsx', 'prisma/seed.ts'], {
    cwd: packageRoot,
    env: { PATH: process.env.PATH, ...env },
  });

beforeAll(async () => {
  db = await createTestDatabase();
  client = new pg.Client({ connectionString: db.url });
  await client.connect();
});

afterAll(async () => {
  await client?.end();
  await db?.drop();
});

const counts = async () => {
  const one = async (table: string) =>
    Number((await client.query<{ n: string }>(`SELECT count(*) AS n FROM ${table}`)).rows[0]?.n);
  return {
    staff: await one('staff'),
    profile: await one('business_profile'),
    categories: await one('service_category'),
    services: await one('service'),
    rules: await one('availability_rule'),
  };
};

describe('prisma/seed.ts', () => {
  it('refuses to run unless APP_ENV=local', async () => {
    await expect(seed({ DATABASE_URL: db.url, APP_ENV: 'production' })).rejects.toThrow(
      /APP_ENV=local/,
    );
  });

  it('seeds labelled DEV DEFAULT data that satisfies every constraint, and is idempotent', async () => {
    await seed({ DATABASE_URL: db.url, APP_ENV: 'local' });
    const first = await counts();
    expect(first).toEqual({ staff: 1, profile: 1, categories: 2, services: 4, rules: 10 });

    await seed({ DATABASE_URL: db.url, APP_ENV: 'local' });
    expect(await counts()).toEqual(first);

    const texts = await client.query<{ name: string }>(
      `SELECT name FROM service UNION ALL SELECT name FROM service_category UNION ALL SELECT display_name FROM staff`,
    );
    for (const { name } of texts.rows) expect(name).toContain('DEV DEFAULT, not a business fact');
    const { rows } = await client.query<{ t: string }>(
      'SELECT DISTINCT price_type::text AS t FROM service ORDER BY 1',
    );
    expect(rows.map((r) => r.t)).toEqual(['CONSULTATION', 'FIXED', 'FROM', 'RANGE']);
  });

  it('keeps owner-edited settings and hours when run again', async () => {
    await client.query('UPDATE business_profile SET min_notice_minutes = 7');
    await client.query(`DELETE FROM availability_rule WHERE weekday <> 2`);
    await seed({ DATABASE_URL: db.url, APP_ENV: 'local' });
    const profile = await client.query<{ min_notice_minutes: number }>(
      'SELECT min_notice_minutes FROM business_profile',
    );
    expect(profile.rows[0]?.min_notice_minutes).toBe(7);
    expect((await counts()).rules).toBe(2);
  });
});
