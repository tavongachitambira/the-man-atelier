import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

export type CreatePrismaClientOptions = {
  /** PostgreSQL connection string for the app role. */
  connectionString: string;
  /** Pool size. Defaults to the driver's default (10). */
  maxConnections?: number;
};

/**
 * The one place a Prisma client is constructed. Prisma 7 requires a driver adapter; this uses node-postgres.
 * Callers own the client's lifetime (call `$disconnect()` when done).
 */
export function createPrismaClient({
  connectionString,
  maxConnections,
}: CreatePrismaClientOptions): PrismaClient {
  const adapter = new PrismaPg({
    connectionString,
    ...(maxConnections === undefined ? {} : { max: maxConnections }),
  });
  return new PrismaClient({ adapter });
}
