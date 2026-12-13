import { createTestDatabase, type TestDatabase } from '@repo/database/testing';
import { afterEach, beforeAll, afterAll, describe, expect, it, vi } from 'vitest';

// Walking skeleton, end to end: HTTP handler -> platform service -> Prisma -> real PostgreSQL.

type GlobalWithDatabase = typeof globalThis & {
  __atelierDatabase?: { $disconnect: () => Promise<void> };
};

let db: TestDatabase;

beforeAll(async () => {
  db = await createTestDatabase();
});

afterAll(async () => {
  await db?.drop();
});

afterEach(async () => {
  const globalWithDatabase = globalThis as GlobalWithDatabase;
  await globalWithDatabase.__atelierDatabase?.$disconnect();
  delete globalWithDatabase.__atelierDatabase;
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function callReadiness(databaseUrl: string) {
  vi.resetModules();
  vi.stubEnv('APP_ENV', 'local');
  vi.stubEnv('APP_URL', 'http://localhost:3000');
  vi.stubEnv('DATABASE_URL', databaseUrl);
  const { GET } = await import('@/app/api/health/ready/route');
  return GET();
}

describe('GET /api/health/ready', () => {
  it('is 200 when the database is reachable', async () => {
    const response = await callReadiness(db.url);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok', checks: { database: 'ok' } });
  });

  it('is 503 when the database is unreachable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await callReadiness('postgresql://atelier:wrong@127.0.0.1:1/none');

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      status: 'unavailable',
      checks: { database: 'failed' },
    });
  });
});
