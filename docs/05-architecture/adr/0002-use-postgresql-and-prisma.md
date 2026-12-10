# ADR-0002: Use PostgreSQL with Prisma (raw SQL where required)

- **Status:** **Accepted** (2026-12-09, as written) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Database overview](../../06-database/database-overview.md) · [ADR-0006](0006-owner-approved-booking-model.md)

## Context
Bookings and stock need strong integrity. Overlap prevention is best enforced by the database, which only PostgreSQL offers natively (exclusion constraints on ranges).

## Decision
**PostgreSQL** as the single system of record. **Prisma** for schema, migrations, typed CRUD. Constraints Prisma cannot model (exclusion constraint, range expressions) are added through **custom SQL migrations** and exercised by **raw SQL** in the few conflict-critical repository functions; a schema test asserts the constraint exists.

## Alternatives considered
| Option | For | Against |
|---|---|---|
| Drizzle / Kysely | SQL-first, close to Postgres features | Less familiar; fewer migration conveniences (judgement) |
| MySQL | Widely hosted | No exclusion constraints; weaker fit |
| SQLite/Turso | Very simple | Single-writer model and no range constraints |
| MongoDB | Flexible documents | Poor fit for relational integrity and transactions |

## Consequences
+ Integrity in the database; good developer experience. − Two ways to talk to the database (Prisma + raw SQL) — keep raw SQL small and tested. Check the **current Prisma major's** requirements (client generation, driver adapters) before starting; not verified here.

## What could change this
If raw SQL grows beyond a handful of queries, reconsider a SQL-first tool. Hosting that lacks the `btree_gist` extension (unlikely on managed Postgres) would force an application-level lock design.
