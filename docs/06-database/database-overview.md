# Database Overview

> **Purpose:** Principles and conventions for the PostgreSQL database. **Slice 0 (2026-12-12) created the first schema, two migrations and the Prisma setup for `staff` and `schedule_entry` only; everything else is still design.**
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Data model](data-model.md) · [Schema](database-schema.md) · [Data integrity and migrations](data-integrity-and-migrations.md) · [ADR-0002](../05-architecture/adr/0002-use-postgresql-and-prisma.md)

## 1. Choices

PostgreSQL (a currently supported major version, pinned at R0) as the single system of record; Prisma for migrations and typed access; raw SQL for the overlap constraint and a few conflict-critical queries. Extensions: `btree_gist` (overlap constraint), `citext` (case-insensitive email) — confirm availability on the chosen host ([ADR-0012](../05-architecture/adr/0012-hosting-and-environments.md)).

## 2. Conventions

| Topic | Convention |
|---|---|
| Names | `snake_case`; singular table names; `*_id` foreign keys; `*_at` for instants; `*_paise` for money |
| Identifiers | Opaque, non-sequential primary keys (UUID; time-ordered v7 if the toolchain supports it, else v4). Anything shown in a URL is a separate random token or slug, never a guessable id |
| Instants | `timestamptz`, UTC ([ADR-0011](../05-architecture/adr/0011-money-and-time-handling.md)) |
| Money | `integer` paise + `currency` text (`INR`) |
| Enums | PostgreSQL enums or checked text; changes via expand/contract migrations |
| Deletion | No blanket soft-delete. Use status fields; `erased_at` for customers; hard-delete only through retention and erasure jobs |
| JSONB | Only for genuinely variable payloads (consultation answers, audit before/after, event payloads); never for data that needs constraints or joins |
| Integrity | Constraints in the database: NOT NULL, FK, CHECK, unique, exclusion — not only in code |
| Indexes | On foreign keys, lookup columns, and status+time predicates used by jobs; review with `EXPLAIN` before adding more |
| Privacy | Every column is classified (see [data dictionary](data-dictionary.md)); personal data columns are the minimum needed |
| Multi-stylist readiness | `staff_id` on availability and schedule entries from day one (one seeded row). **No** `location_id` or tenant id until a trigger occurs ([system overview §5](../05-architecture/system-overview.md)) |

## 3. Roles and access

Separate database roles: **migrator** (DDL, used only by the deploy step), **app** (DML only; no DDL), **readonly** (analytics/support, optional). `audit_log` is insert-only for the app role. Credentials via secrets, rotated; TLS required.

## 4. Capacity notes

At A-005 (≤ 200 appointments and ≤ 100 orders a month) a small instance is ample; tables stay tiny. The design effort goes into integrity and privacy, not throughput. Use a connection pooler if the host runs serverless functions.

## 5. Environments

Local: PostgreSQL in Docker with a fake-data seed. Preview: per-PR branch or schema where the host supports it. Production: managed with point-in-time recovery ([backup and recovery](../11-deployment-and-operations/backup-and-recovery.md)). **Production data is never copied to non-production** without anonymisation.
