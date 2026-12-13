# Integration Testing

> **Purpose:** Verify behaviour that only exists with a real database, real transactions and real concurrency.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Testing strategy](testing-strategy.md) · [Data integrity](../06-database/data-integrity-and-migrations.md) · [ADR-0006](../05-architecture/adr/0006-owner-approved-booking-model.md)

## 1. Environment

Real **PostgreSQL** (same major as production) started by Docker Compose locally and as a service container in CI; migrations applied from scratch for each run; a transaction-per-test or truncate strategy for isolation; Mailpit for email. SQLite or in-memory substitutes are **not** used: the exclusion constraint and row locks exist only in PostgreSQL.

**Implemented in Slice 0:** `@repo/database/testing` creates a uniquely named database per test file from `DATABASE_URL` (the role needs `CREATEDB`), applies the migration SQL from scratch and drops it afterwards, so files run in parallel with no shared state. The overlap suite runs 12 simultaneous overlapping inserts (exactly one wins), two deterministic barrier tests (the second writer is seen waiting on a lock in `pg_stat_activity`, then fails when the first commits or proceeds when it rolls back), half-open ranges, RELEASED entries and per-staff isolation. A **negative control** drops the constraint and asserts that all 12 inserts then succeed, so the burst test is known to be able to fail. `apps/web` has one end-to-end test of `/api/health/ready` against a real database.

## 2. Must-have suites

| Suite | Cases |
|---|---|
| **Overlap and concurrency** | Parallel approvals of overlapping requests → exactly one succeeds, the other gets `Conflict`; approval vs owner-created block at the same time; concurrent cancel and approve on the same request; barrier-based tests to force interleaving |
| **Approval transaction** | Atomic: entry + status + audit + outbox together; rollback leaves nothing behind; duration adjustment re-checked |
| **Idempotency** | Same key twice → one request; same key different payload → error |
| **Expiry job** | Re-run safety; concurrent runs; only `REQUESTED`/`COUNTER_OFFERED` affected |
| **Outbox** | `SKIP LOCKED` claims; retry/back-off; dedupe; failure state; handler idempotency |
| **Retention/erasure jobs** | Photos and tokens past retention removed; erasure removes/anonymises the right columns and keeps the right records |
| **Constraints** | Price-type consistency, portfolio consent check, `audit_log` immutability (role test), unique keys |
| **Migrations** | Apply to empty DB; apply to previous-release schema with data; constraint-existence test |
| **Authorization at the data layer** | Repository calls with wrong actor/ownership fail |
| **Webhooks** | Signature verification, duplicates, out-of-order events (email in R1; payments in R2) |
| **Stock (R2)** | Last-unit race, reservation expiry, refund consistency |

## 3. Adapters

Third-party adapters are tested against **fakes** plus **contract tests** that run the same expectations against the fake and (manually, occasionally) the vendor sandbox. Real vendors are never called from CI.

## 4. Practices

Deterministic clock; explicit transaction boundaries in tests; no sleeps — use barriers and polling with timeouts; test data created by builders; failures print the conflicting rows for debugging.
