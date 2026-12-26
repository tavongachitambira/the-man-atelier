import 'server-only';
import { createPrismaClient, type Prisma, type PrismaClient } from '@repo/database';
import { getServerEnv } from './env';

/** A database handle: the pooled client, or the client a transaction callback receives. */
export type DbClient = PrismaClient | Prisma.TransactionClient;

// One pooled client per server process. The global survives dev-server hot reloads.
// Only data layers (and platform itself) may call this; UI code importing it is a lint error.
const globalForDatabase = globalThis as typeof globalThis & { __atelierDatabase?: PrismaClient };

export function getDatabase(): PrismaClient {
  globalForDatabase.__atelierDatabase ??= createPrismaClient({
    connectionString: getServerEnv().DATABASE_URL,
  });
  return globalForDatabase.__atelierDatabase;
}
