# ADR-0006: Owner-approved booking with database-enforced overlap prevention

- **Status:** **Accepted** (approval rule — stated in the brief, no compelling reason to revisit found; mechanism below accepted as written 2026-12-09) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Business rules](../../02-requirements/business-rules.md) · [Acceptance criteria](../../02-requirements/acceptance-criteria.md) · [Backend architecture §2](../backend-architecture.md) · [RISK-01, RISK-04](../../01-product/risk-register.md)

## Context
Customers *request*; the owner *approves or rejects*. Risks: (1) approval latency loses prospects (P-05); (2) double-booking; (3) conflicting simultaneous requests; (4) expired requests; (5) the owner changing duration at approval.

## Decision
1. **Requests do not block the calendar.** Only `APPROVED` appointments and owner blocks do (BR-BKG-001). This prevents slot-hoarding and keeps availability honest.
2. **Overlap prevention is a database constraint** on a single `schedule_entry` table that holds appointments *and* blocks (per staff). Delivered in Slice 0 as a custom migration (see the implementation notes); the form is:
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE schedule_entry
  ADD CONSTRAINT schedule_entry_no_overlap
  EXCLUDE USING gist (staff_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&)
  WHERE (status = 'ACTIVE');
```
   `end_at` includes the service buffer. A violation maps to a `Conflict` result.
3. **Approval is one transaction:** lock the request row → re-check status/expiry → insert the schedule entry (constraint decides) → set `APPROVED` → audit → outbox events. Two simultaneous approvals: exactly one wins.
4. **Conflicting pending requests** are flagged after an approval, not auto-rejected; the owner chooses reject or counter-offer.
5. **Expiry:** a job moves undecided requests to `EXPIRED` at `expires_at`; reminders at 50% and 90% of the window; customer told with a rebooking link.
6. **Owner may adjust duration/estimate at approval**; the check runs with the new duration; the customer sees the change and may cancel free of charge until the cut-off (BR-BKG-006).
7. **Reschedule** = linked new request; original stays valid until the new one is approved (BR-BKG-007).
8. **Deposits (if ever)** add `AWAITING_DEPOSIT` after approval with a payment deadline, releasing the slot on expiry — state machine designed now, not built (Q-023).

## Alternatives considered
| Option | Verdict | Reason |
|---|---|---|
| Instant confirmation | Not chosen | Contradicts the brief; owner wants control of who and what is booked |
| **Hybrid** (auto-approve trusted clients when the slot is free) | **Planned as R4** (F-BKG-12) | Needs history and measured latency pain first |
| Soft holds on pending requests | Rejected | Invites griefing and blocks real bookings; owner cannot see true free time |
| Application-level overlap check only | Rejected | Race conditions; two devices or retries can double-book |
| Advisory locks only | Rejected as sole mechanism | Protects only code paths that remember to use it |

## Consequences
+ Double-booking becomes impossible at the data layer; behaviour is testable (AC-ADM-02, AC-ADM-03). − Customers may see a slot as free that gets taken before approval — mitigated by honest labelling ("not confirmed until approved") and alternatives. − Prisma cannot model the constraint (see [ADR-0002](0002-use-postgresql-and-prisma.md)).

## What could change this
Measured approval latency harming conversion (M-03, M-05) → bring the hybrid forward. If the owner later has several stylists, the constraint is already per-`staff_id`.

## Open inputs
Q-012 (processing/overlap), Q-015, Q-020–Q-025.

## Implementation notes (Slice 0, 2026-12-12)

- **Delivered** as `packages/database/prisma/migrations/20261212100100_schedule_entry_no_overlap/migration.sql`, in exactly the form above, plus `CHECK (end_at > start_at)` and `CHECK (kind <> 'APPOINTMENT' OR appointment_id IS NOT NULL)`. The columns are `start_at` and `end_at`, as in the illustration.
- **The appointment foreign key.** The `appointment` table is created in Slice 2, so `schedule_entry.appointment_id` is a plain nullable unique column until then. The column and its CHECK exist from day one (the CHECK needs only the column); **Slice 2's migration adds the foreign key** `appointment_id → appointment(id)` together with the table. Slice 0 never writes an appointment id: the tests insert only `BLOCK` entries and assert that the CHECK rejects an `APPOINTMENT` entry without an id. Until Slice 2 nothing would stop a dangling id, which is acceptable because nothing writes one.
- **Verified on PostgreSQL 18.7:** 12 simultaneous overlapping inserts, exactly one succeeds and the rest fail with SQLSTATE `23P01`; a second writer blocks on the first writer's uncommitted entry and fails when it commits, or proceeds when it rolls back; with `[)` ranges, 10:00–11:00 and 11:00–12:00 do not conflict; `RELEASED` entries do not block and cannot be re-activated into an overlap; different staff may share a slot. The negative control drops the constraint and shows that all 12 inserts then succeed.
- This answers the decision's "validate in a spike": the constraint works as written with `btree_gist`, a trusted extension, so the migrator role needs only `CREATE` on the database.

## Implementation notes (Slice 2, part 1, 2026-12-25)

- **The foreign key is in.** `20261225100000_appointment_request` adds `schedule_entry_appointment_id_fkey` (`ON DELETE RESTRICT ON UPDATE CASCADE`) together with the `appointment` table, as the Slice 0 note promised. An appointment that holds the calendar cannot be deleted (SQLSTATE `23001`), and an `APPOINTMENT` entry cannot name an appointment that does not exist (`23503`). The CHECKs, the unique column and the exclusion constraint are unchanged.
- **A request still never touches the calendar.** Nothing in the Slice 2 tables writes to `schedule_entry`; only Slice 3's approval does, in the transaction that sets `APPROVED`.
- **One Slice 1 test changed:** the capped-day test in `availability.integration.test.ts` used an invented appointment id, which the foreign key now refuses, so it creates a real appointment first (and the suite's reset deletes appointments and customers).
- **Verified** by `appointment-request.integration.test.ts` (88 tests on PostgreSQL 18.7): the restrict, unique and not-found behaviour above, every CHECK by name with accepted and rejected values, and the whole aggregate through the Prisma client.
