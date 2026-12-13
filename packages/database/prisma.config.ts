import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'prisma/config';

// Prisma 7 does not load .env files by itself. Local development keeps one root-level .env.local
// (docs/10-development/environment-setup.md); CI and deploy pass real environment variables.
const rootEnvFile = fileURLToPath(new URL('../../.env.local', import.meta.url));
if (existsSync(rootEnvFile)) process.loadEnvFile(rootEnvFile);

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // The migrator role is used for DDL (docs/06-database/database-overview.md §3). Locally the app
    // connection doubles as the migrator. Commands that need no database (generate) work with it unset.
    url: process.env.DATABASE_MIGRATE_URL ?? process.env.DATABASE_URL ?? '',
  },
});
