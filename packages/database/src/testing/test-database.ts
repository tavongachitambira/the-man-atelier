import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { readMigrationSql } from './migrations';

export type TestDatabase = {
  name: string;
  /** Connection string for the throwaway database. */
  url: string;
  /** Drops the database, disconnecting any remaining sessions. */
  drop: () => Promise<void>;
};

const quoteIdentifier = (name: string) => `"${name.replaceAll('"', '""')}"`;

function withDatabase(connectionString: string, database: string): string {
  const url = new URL(connectionString);
  url.pathname = `/${database}`;
  return url.toString();
}

/** Applies every migration's SQL, in order, to the database at `connectionString`. */
export async function applyMigrations(connectionString: string): Promise<void> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    for (const migration of await readMigrationSql()) {
      await client.query(migration.sql);
    }
  } finally {
    await client.end();
  }
}

/**
 * Creates a fresh, uniquely named database on the server that DATABASE_URL points at (the role needs
 * CREATEDB) and applies the migrations from scratch. Real PostgreSQL only: the exclusion constraint and
 * row locks exist nowhere else (docs/09-testing-and-quality/integration-testing.md §1).
 */
export async function createTestDatabase(
  options: { adminUrl?: string | undefined; migrate?: boolean } = {},
): Promise<TestDatabase> {
  const adminUrl = options.adminUrl ?? process.env.DATABASE_URL;
  if (!adminUrl) {
    throw new Error(
      'DATABASE_URL is required for integration tests (see docs/10-development/environment-setup.md).',
    );
  }
  const name = `atelier_test_${randomBytes(6).toString('hex')}`;

  const withAdmin = async (sql: string) => {
    const admin = new pg.Client({ connectionString: adminUrl });
    await admin.connect();
    try {
      await admin.query(sql);
    } finally {
      await admin.end();
    }
  };

  await withAdmin(`CREATE DATABASE ${quoteIdentifier(name)}`);
  const url = withDatabase(adminUrl, name);
  if (options.migrate !== false) {
    try {
      await applyMigrations(url);
    } catch (error) {
      await withAdmin(`DROP DATABASE IF EXISTS ${quoteIdentifier(name)} WITH (FORCE)`);
      throw error;
    }
  }
  return {
    name,
    url,
    drop: () => withAdmin(`DROP DATABASE IF EXISTS ${quoteIdentifier(name)} WITH (FORCE)`),
  };
}
