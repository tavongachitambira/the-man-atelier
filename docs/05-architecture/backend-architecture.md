# Backend Architecture

> **Purpose:** Server-side design: services, transactions, concurrency, outbox, jobs, error model, rate limiting, observability and failure handling.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Architecture design](architecture-design.md) · [Database](../06-database/database-overview.md) · [API conventions](../07-api-and-integrations/api-conventions.md) · [Security overview](../08-security-and-compliance/security-overview.md)

## 1. Application services

Each use case is a function `useCase(actor, input) → Result` in a module: it authorizes, validates, opens a transaction when state changes, calls domain functions and repositories, writes audit and outbox rows, and returns a typed result. Examples: `booking.createRequest`, `booking.approve`, `booking.cancel`, `scheduling.getAvailableStarts`, `customers.eraseCustomer`.

## 2. Concurrency and integrity

| Concern | Technique |
|---|---|
| Double-booking | A **database exclusion constraint** over active schedule entries (per staff) makes overlap impossible; approval inserts the entry inside a transaction and maps the constraint error to a `Conflict` result ([ADR-0006](adr/0006-owner-approved-booking-model.md)) |
| Two writers on one request | `SELECT … FOR UPDATE` on the request row, then re-check status |
| Stock oversell (R2) | Conditional update `UPDATE … SET available = available − n WHERE available ≥ n`; reservations with TTL; release job |
| Duplicate submissions | Idempotency key per submission/checkout; unique constraint on key |
| Duplicate webhooks/events | `webhook_event(event_id)` unique; handlers idempotent |
| Isolation | Default READ COMMITTED + constraints and explicit locks; avoid SERIALIZABLE retries unless needed |

## 3. Outbox and jobs

`outbox_event(id, type, aggregate_id, payload, status, attempts, next_attempt_at, locked_at, dedupe_key)`. A job claims batches with `FOR UPDATE SKIP LOCKED`, runs handlers, applies exponential back-off, and marks `FAILED` after a limit (visible in admin).

| Job | Cadence (proposed) | Purpose |
|---|---|---|
| `outbox-drain` | every minute | Deliver emails and alerts |
| `expire-requests` | every 5 min | `REQUESTED`/`COUNTER_OFFERED` past deadline → `EXPIRED`; owner SLA reminders at 50%/90% |
| `send-reminders` | every 15 min | 24 h (and optional 2 h) reminders |
| `cleanup` | daily | Delete expired tokens, reference images past retention, old webhook rows |
| `release-reservations` *(R2)* | every 5 min | Release unpaid stock holds |
| `reconcile-payments` *(R2)* | daily | Compare gateway vs local state; alert on mismatch |

Jobs are **idempotent**, time-bounded, guarded by an advisory lock or status predicates, and invoked by the platform scheduler through authenticated route handlers (shared secret + optional IP allow-list). Whether this suffices depends on the host ([ADR-0012](adr/0012-hosting-and-environments.md)); a long-running worker is the documented upgrade.

## 4. Error model

Domain errors are typed (`NotFound`, `Forbidden`, `Conflict`, `Validation`, `RateLimited`, `Unavailable`). Server Actions return result objects; route handlers return RFC 9457 problem-details JSON ([API conventions](../07-api-and-integrations/api-conventions.md)). Unexpected errors are logged with a correlation ID and shown to users as a generic message. No stack traces or internals in responses.

## 5. Rate limiting and abuse control

Token-bucket limits per IP and per contact on request submission, manage-link lookups, sign-in and uploads. Storage: start with a PostgreSQL table (no extra infrastructure); move to an edge/Redis store if the host provides one cheaply. A bot challenge (privacy-respecting) on public forms; honeypot field and time-to-submit check as low-friction extras. Counters never reveal whether an account or token exists.

## 6. Configuration, secrets, flags

Environment variables validated at startup (fail fast); secrets never in the repository or client bundle; feature flags for R2/R3 code shipped dark ([environment variables](../10-development/environment-variables.md)).

## 7. Observability

Structured JSON logs with correlation IDs and no personal data; error tracking; `/api/health` (liveness) and a deeper readiness check; business alerts: oldest pending request age, outbox failures, job lateness, 5xx rate ([monitoring](../11-deployment-and-operations/monitoring-and-logging.md)).

**Implemented in Slice 0:** `/api/health` is liveness only (no dependency is touched, so it never fails because the database is down) and `/api/health/ready` runs `SELECT 1` through the platform module with a 2-second limit and answers 200 or 503 with `{status, checks: {database}}`; neither exposes versions or error text. Logging is one JSON line per event through `platform.log` with stable event names. Environment validation lives in `apps/web/src/modules/platform/env.ts` and runs from `instrumentation.ts` at server start.

## 8. Failure modes

| Failure | Behaviour |
|---|---|
| Email provider down | Requests still stored; outbox retries; failures shown to the owner |
| Database unavailable | Static pages still served from cache; dynamic routes show a clear unavailable page; alert |
| Scheduler misses a run | Next run catches up (jobs select by predicate, not by "last run") |
| Media provider down | Existing images served by CDN cache; uploads fail gracefully; request can proceed without photos |
| Gateway down (R2) | Checkout shows a clear message; no order marked paid without verification |

## 9. Testability

Pure domain code needs no mocks; repositories run against a real PostgreSQL in tests; adapters have fakes and contract tests ([testing strategy](../09-testing-and-quality/testing-strategy.md)).
