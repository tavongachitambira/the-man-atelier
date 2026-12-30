# Environment Setup

> **Purpose:** How to set up a working machine and run the project. The commands were run in Slice 0 (2026-12-12) except where marked **not yet verified**.
> **Status:** v0.2 · 2026-12-12 · Slice 0 implemented. The authoring sandbox had no Docker, so the Docker Compose steps are **not yet verified** ([KI-19](../12-maintenance/known-issues.md)); PostgreSQL 18.7 was run directly from binaries there instead.
> **Related:** [Environment variables](environment-variables.md) · [Repository structure](repository-structure.md) · [CI/CD](../11-deployment-and-operations/ci-cd.md)

## 1. Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Git | 2.43 or newer | This repository uses the **SHA-256 object format**: full hashes are 64 hex characters, so quote 7-character short hashes. Slice 0 used Git 2.43; older Git and some GUI clients may not clone it ([KI-21](../12-maintenance/known-issues.md)). |
| Node.js | **26.14.0** (current LTS) | Pinned in `.node-version` and `engines`. Node 26 entered LTS in October 2026. |
| pnpm | **12.26.0** | Through Corepack, pinned with its integrity hash in `packageManager`. **Node 25 and later no longer bundle Corepack:** run `npm install --global corepack@0.36.0` once. |
| Docker (with Compose) | Current | PostgreSQL 18 and Mailpit. |
| PostgreSQL | **18** | Same major in `docker-compose.yml` and CI (`postgres:18`; minor versions float). 18 is supported until November 2030; 19 (released 19 November 2026) is too new to pin yet. |
| Playwright browsers | Not needed yet | End-to-end tests start in a later slice. |

Linux, macOS and Windows with WSL2 are supported; **Linux or WSL2 is recommended** for the most consistent tooling. `.gitattributes` normalises line endings to LF.

## 2. First run

```
git clone https://github.com/tavongachitambira/the-man-atelier.git
cd the-man-atelier
npm install --global corepack@0.36.0   # only needed on Node 25+, which no longer bundles Corepack
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env.local             # fake values that match docker-compose.yml
docker compose up -d                   # PostgreSQL 18 + Mailpit (not yet verified)
pnpm db:generate                       # Prisma client (Turborepo also runs it before lint, typecheck, test, build)
pnpm db:migrate && pnpm db:seed        # apply migrations; insert one clearly fake staff row
pnpm dev                               # http://localhost:3000
# send queued e-mail (needs CRON_SECRET in .env.local); it appears in Mailpit at http://localhost:8025
curl -X POST http://localhost:3000/api/jobs/outbox -H "Authorization: Bearer $CRON_SECRET"
```

Smoke check: `curl localhost:3000/api/health` returns `{"status":"ok"}`; `curl localhost:3000/api/health/ready` returns 200 when the database is reachable and 503 when it is not.

## 3. Commands

| Command | What it does |
|---|---|
| `pnpm dev` / `pnpm build` | Next.js development server / production build, through Turborepo |
| `pnpm format` / `pnpm format:check` | Prettier write / check (code and configuration; Markdown is validated by docs-check instead) |
| `pnpm lint` | ESLint: TypeScript, React, hooks, jsx-a11y, the type-checked TypeScript rules (typescript-eslint `recommended-type-checked`), import boundaries, domain purity (no packages, frameworks, other modules or clock in `modules/*/domain`). Warnings fail |
| `pnpm typecheck` | `tsc --noEmit` in every workspace (`next typegen` first in `apps/web`) |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:integration` | Integration tests on **real PostgreSQL**; needs `DATABASE_URL` and a role that may `CREATE DATABASE` |
| `pnpm test:tooling` | Proves the import-boundary lint rules fire (`node --test`) |
| `pnpm test:e2e` | End-to-end tests in a real browser (Playwright); see section 5 |
| `pnpm docs:check` | Documentation links and IDs |
| `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:seed` | Prisma client / apply migrations / DEV DEFAULT seed (refuses unless `APP_ENV=local`) |
| `pnpm --filter @repo/database db:migrate:create` | New migration in create-only mode: review the SQL and add custom SQL for what Prisma cannot express |
| `pnpm --filter @repo/database db:diff` | Fails if the migrations and `schema.prisma` disagree (needs the Prisma engine, see section 6) |

Before committing: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm test:tooling && pnpm build && pnpm docs:check`, then `pnpm test:e2e` when a page or a journey changed.

## 4. Configuration

One `.env.local` at the **repository root** (git-ignored). `apps/web` loads it through `next.config.ts` and the Prisma config loads it too; CI and deployed environments pass real environment variables instead. Slice 0 validates `APP_ENV` (required: `local`, `preview` or `production`), `APP_URL` and `DATABASE_URL`; `NODE_ENV` is set by the tools, so do not put it in an env file. `DATABASE_MIGRATE_URL` (the migrator role) is read only by the Prisma CLI and falls back to `DATABASE_URL` locally. The server refuses to start with a missing or malformed value; the error names the variable and never prints its value ([environment variables](environment-variables.md)).

## 5. Integration and end-to-end tests

Each test file creates its own uniquely named database on the server that `DATABASE_URL` points at, applies the migration SQL from scratch and drops the database afterwards, so files run in parallel and nothing leaks between tests. Concurrency tests use barriers (polling `pg_stat_activity`) and never sleep. The harness applies the same SQL files `prisma migrate deploy` runs; CI additionally runs the real Prisma path and a drift check.

**End-to-end tests** (`pnpm test:e2e`, in `apps/web/e2e`) drive the built app in Chromium: a phone with and without JavaScript, and a desktop. They need `pnpm build` first, PostgreSQL with the migrations and the seed applied, Mailpit (`docker compose up -d` gives both services) and, once, `pnpm --filter @repo/web exec playwright install chromium`. The config starts the server on port 3100 with its own `APP_URL`, and sets `APP_ENV=local` and a random `CRON_SECRET` if they are unset. On a machine that cannot download Playwright's browser, set `E2E_CHROMIUM_PATH` to an installed Chromium. The tests add requests to the database and briefly block one time in the calendar, so point them at a development database only.

## 6. Working with the supply-chain settings

`pnpm-workspace.yaml` holds the controls ([security overview](../08-security-and-compliance/security-overview.md), SEC-020). What you will notice:

- A release younger than **7 days** is not installed (`minimumReleaseAge`). For an urgent security fix, add that exact version to `minimumReleaseAgeExclude` and say why in the commit message.
- Install scripts are blocked. A dependency that has one makes `pnpm install` fail (`ERR_PNPM_IGNORED_BUILDS`) until it is listed under `allowBuilds` as `true` or `false` after review.
- `trustPolicy: no-downgrade` rejects a release published with weaker provenance than an earlier one (`ERR_PNPM_TRUST_DOWNGRADE`). Two exact versions are excepted, with reasons, in the file.
- Add dependencies with an exact version (`saveExact` is on) and state the reason in the commit message.
- **The Prisma CLI downloads its schema engine from `binaries.prisma.sh` on first use**, even though install scripts are blocked. A network that blocks that host cannot run `prisma generate`, `migrate` or `db:diff`. The Slice 0 sandbox could run `generate` only, by pointing `PRISMA_SCHEMA_ENGINE_BINARY` at a placeholder file (generation itself uses WebAssembly); never set that variable on a machine that needs migrations ([KI-20](../12-maintenance/known-issues.md)).

## 7. Local services

PostgreSQL 18 (data in a named Docker volume) and Mailpit (SMTP on 1025, captured email at http://localhost:8025), both bound to `127.0.0.1`. Optional fake adapters for media and payments will mean no vendor account is needed to develop.

## 8. Safety rules

Never use production credentials or data locally · `.env*` files are git-ignored; only `.env.example` (fake values) is committed · use a password manager; enable MFA on GitHub and every vendor account · do not paste secrets or personal data into issue trackers or AI prompts.

## 9. Troubleshooting

| Symptom | Fix |
|---|---|
| Port 5432 already in use | Change the compose port and `DATABASE_URL` |
| `EnvValidationError` at start | The message names the variable; correct `.env.local` |
| `Cannot find module './generated/prisma/client'` | `pnpm db:generate` |
| `ERR_PNPM_IGNORED_BUILDS` / `ERR_PNPM_TRUST_DOWNGRADE` | Review the package, then follow section 6 |
| `ERR_PNPM_NO_MATCHING_VERSION` for a version that exists | It is younger than 7 days; wait, or add an exclusion with a reason |
| Prisma cannot download `schema-engine` | The network blocks `binaries.prisma.sh` (section 6) |
| Integration tests: `DATABASE_URL is required` / permission denied to create database | Set `DATABASE_URL` and use a role with `CREATEDB` (the compose role is a superuser) |
| Email not arriving | Is `CRON_SECRET` set and did the job run (`/api/jobs/outbox`)? Check Mailpit; a `FAILED` row in `outbox_event` means eight attempts failed |
