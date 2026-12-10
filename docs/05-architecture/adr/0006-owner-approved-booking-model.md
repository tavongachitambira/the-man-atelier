# ADR-0006: Owner-approved booking with database-enforced overlap prevention

- **Status:** **Accepted** (approval rule — stated in the brief, no compelling reason to revisit found; mechanism below accepted as written 2026-12-09) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Business rules](../../02-requirements/business-rules.md) · [Acceptance criteria](../../02-requirements/acceptance-criteria.md) · [Backend architecture §2](../backend-architecture.md) · [RISK-01, RISK-04](../../01-product/risk-register.md)

## Context
Customers *request*; the owner *approves or rejects*. Risks: (1) approval latency loses prospects (P-05); (2) double-booking; (3) conflicting simultaneous requests; (4) expired requests; (5) the owner changing duration at approval.

## Decision
1. **Requests do not block the calendar.** Only `APPROVED` appointments and owner blocks do (BR-BKG-001). This prevents slot-hoarding and keeps availability honest.
2. **Overlap prevention is a database constraint** on a single `schedule_entry` table that holds appointments *and* blocks (per staff). Illustrative form — to be validated in a spike and delivered as a custom migration, **not created in this phase**:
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
