# Data Model

> **Purpose:** The domain model in words: aggregates, relationships, invariants, and what is deliberately left out.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [ERD](entity-relationship-diagram.md) · [Schema](database-schema.md) · [Business rules](../02-requirements/business-rules.md) · [Glossary](../00-start-here/project-glossary.md)

## 1. Bounded contexts and aggregates

| Context (module) | Aggregates | Notes |
|---|---|---|
| Catalogue (`catalog-services`) | Service (with category) | Price type, factors, duration, buffer |
| Scheduling | Staff availability (rules + exceptions); **Schedule entry** | One table for appointments and blocks so overlap is prevented across both |
| Booking | **Appointment** (request → appointment), counter-offer, manage token | The request and the appointment are the **same record at different statuses** |
| Customers | Customer (+ notes, consents) | A customer is **not** a login |
| Content | Business profile, portfolio item (+ media), policy (versioned), FAQ, testimonial | Consent gates publication |
| Media | Media asset (public vs private kind) | Retention per kind |
| Notifications | Outbox event, notification | Same-transaction writes |
| Identity | User, session, credentials | Owner now; customers R2 |
| Commerce *(R2)* | Product (+ variants, batches), reservation, order (+ items, payments, refunds, shipment), return request | Snapshots of prices and tax |
| Admin | Audit log, job runs | Append-only audit |

## 2. Key relationships

- **Appointment → Customer** (many-to-one); **Appointment → Services** via line items that **snapshot** name, price type/range, duration and buffer, so later catalogue edits never rewrite history.
- **Appointment → Preferences** (up to 3 requested start times) and **→ Counter-offers** (0–3).
- **Appointment → Schedule entry** (0 or 1): created at approval; released on cancel/reschedule.
- **Reschedule:** a new appointment points to the original via `reschedule_of_id`; when approved, the original becomes `RESCHEDULED` and its entry is released **in the same transaction**.
- **Portfolio item → Media assets** (ordered, with role: main/before/after) and **→ Consent** (required when the item shows a client).
- **Customer → Consent records** (purpose, version, granted/withdrawn).
- **Policy documents** are versioned; consent and acceptance records reference the version in force.

## 3. Invariants (enforced in the database wherever possible)

1. No two `ACTIVE` schedule entries for the same staff overlap (exclusion constraint).
2. An appointment has at most one active schedule entry.
3. `end_at > start_at`; durations positive; buffers ≥ 0.
4. Price fields match the price type (`FIXED` ⇒ min = max; `RANGE`/`FROM` ⇒ min set; `CONSULTATION` ⇒ none).
5. A visible portfolio item that shows a client has a consent reference.
6. Idempotency keys are unique within their scope.
7. Stock never below zero; reservations never exceed available (R2).
8. Webhook event ids unique per provider (R2 and email events).
9. `audit_log` rows are never updated or deleted by the application role.

## 4. Deliberately not modelled yet

Locations and tenants · multiple concurrent clients per stylist · loyalty and gift-card balances · discount codes · product reviews (R3) · staff roles beyond owner · recurring appointments · waitlists. Each has a trigger in [system overview §5](../05-architecture/system-overview.md) or [future improvements](../12-maintenance/future-improvements.md).

## 5. Why one `schedule_entry` table

If appointments and blocks lived in separate tables, a database constraint could not stop a block and an appointment from overlapping. A shared table with a `kind` column keeps the guarantee in one place and makes the calendar a single query.
