import 'server-only';
import { pingDatabase } from '@repo/database';
import type { ReadinessResponse } from '@repo/validators';
import { getDatabase } from './database';
import { log } from './logger';

const DATABASE_TIMEOUT_MS = 2000;

/** Deeper than liveness: can this process reach its database? (backend-architecture.md §7) */
export async function checkReadiness(): Promise<{ ok: boolean; body: ReadinessResponse }> {
  let databaseOk = false;
  try {
    databaseOk = await pingDatabase(getDatabase(), { timeoutMs: DATABASE_TIMEOUT_MS });
  } catch {
    databaseOk = false;
  }
  if (!databaseOk) log('error', 'readiness.database_unavailable');
  return {
    ok: databaseOk,
    body: {
      status: databaseOk ? 'ok' : 'unavailable',
      checks: { database: databaseOk ? 'ok' : 'failed' },
    },
  };
}
