# Data Integrity and Migrations

> **Purpose:** How integrity is guaranteed (constraints, transactions, concurrency), how schema changes ship safely, and how erasure and retention work.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Data model §3](data-model.md) · [Backend architecture §2](../05-architecture/backend-architecture.md) · [CI/CD](../11-deployment-and-operations/ci-cd.md) · [Backup and recovery](../11-deployment-and-operations/backup-and-recovery.md)

## 1. Integrity controls

| Risk | Control | Verified by |
|---|---|---|
| Overlapping bookings | Exclusion constraint on `schedule_entry` | TC-BKG concurrency tests; schema test asserting the constraint exists |
| Two writers on one record | Row lock + status re-check; `version` column for optimistic updates in admin forms | Integration tests |
| Duplicate submissions | `idempotency_key` unique | Integration tests |
| Duplicate/out-of-order webhooks | `webhook_event` unique; state derived from authoritative data | Contract tests |
| Oversell (R2) | Conditional `UPDATE … WHERE quantity ≥ n`; reservations with TTL; `CK ≥ 0` | Concurrency test |
| Inconsistent prices | Snapshots on line items; server-side totals | Unit tests |
| Orphans | FKs with deliberate `ON DELETE` (restrict by default; cascade only for owned children) | Schema review |
| Audit tampering | Insert-only grants for the app role | Role test |

## 2. Transactions

Every state change that must be atomic (approve, cancel, reschedule-approve, create request + outbox, checkout + reservation, payment confirmation + stock + outbox) runs in **one database transaction** inside an application service. External calls (email, gateway) **never** happen inside a transaction; they go through the outbox.

## 3. Migrations

- Prisma Migrate for ordinary DDL; **custom SQL migrations** for the exclusion constraint and any construct Prisma cannot express, created with the "create-only" workflow and reviewed by hand.
- **Expand → migrate → contract** for anything destructive: add new, backfill, switch code, remove old in a later release.
- Migrations run in the deploy step by the **migrator** role, never at application start, and never from a preview build against production.
- CI checks: schema drift, migrations apply to an empty database, migrations apply to a copy of the previous release's schema, and the constraint-existence test.
- A backup (or provider restore point) precedes any destructive migration; rollback plans are written per migration.
- **Slice 0 status:** the constraint-existence test, the CHECK-constraint tests and the foreign-key tests are implemented; CI applies the migrations to an empty database through `prisma migrate deploy` and runs the drift check (`prisma migrate diff --exit-code`); both passed on the first run, 2026-12-25 ([KI-18](../12-maintenance/known-issues.md), [KI-20](../12-maintenance/known-issues.md)). "Apply to a copy of the previous release's schema" has nothing to test until a release exists.
- Seeds: structural defaults and a **clearly fake** development dataset; never real customer data; business content (services, prices) is entered by the owner, not seeded. Anything that stands in for an unanswered owner question is a configurable **DEV DEFAULT** in seed/config only, labelled "DEV DEFAULT, not a business fact"; it never appears in public copy, documents or production configuration.

## 4. Retention and erasure

Retention jobs follow the [proposed schedule](data-dictionary.md). **Erasure** (UC-07): the owner reviews what will be removed vs retained; the system nulls or replaces personal fields on the customer, deletes notes and private media, anonymises linked appointment contact fields, keeps minimal records the law or accounting requires, writes an audit entry (without the erased values) and notifies the person. Backups age out under the retention window; the process is described in the privacy notice. Legal review required (RISK-05).

## 5. Data quality

Normalise on write: email lower-cased (`citext`), phone to E.164, names trimmed; slugs unique and stable with redirects on rename; no free-text status values; time zone fixed in configuration.
