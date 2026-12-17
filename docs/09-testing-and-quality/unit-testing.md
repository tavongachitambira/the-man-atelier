# Unit and Component Testing

> **Purpose:** Conventions for fast tests of pure logic and accessible UI behaviour.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Testing strategy](testing-strategy.md) · [Business rules](../02-requirements/business-rules.md)

## 1. What gets unit tests (mandatory)

| Unit | Examples of cases |
|---|---|
| **Availability engine** | Within hours; across breaks; exceptions (closed/extra hours); minimum notice; horizon; granularity; duration + buffer; multi-service sums; entries on boundaries (`[start,end)` semantics); daily cap |
| **Appointment state machine** | Every allowed and every **illegal** transition; terminal states; reschedule linkage |
| **Expiry and reminder selection** | Boundary times; idempotent re-run |
| **Money and tax** (R2) | Paise arithmetic, rounding, MRP ≥ price, tax snapshots |
| **Token utilities** | Generation length, hashing, expiry, constant-time compare |
| **Validators (Zod)** | Phone normalisation (+91, spaces, pasted formats), email, required/optional, limits |
| **Time utilities** | IST ↔ UTC conversion, date-only fields, fixed clock |

## 2. Property-based tests (fast-check) for the availability engine

Invariants to assert over random inputs: **no offered start overlaps an active entry**; every offered slot lies inside working hours; offered slots never violate notice/horizon; shifting all inputs by a whole number of days shifts outputs equally; adding an entry never *adds* availability; the engine is deterministic for the same inputs and clock.

**As implemented (Slice 1, TC-BKG-012).** `availability.property.test.ts` checks every invariant above plus equality with an independent reference model: a different program that walks every minute of every local day with plain integer arithmetic (exact for the fixed-offset zones used, Asia/Kolkata and UTC) and shares no code with the engine. Generators are biased toward boundaries, because random values almost never land exactly on one (notice, entry ends, touching windows), and a guard test fails if scenarios become mostly empty. The properties were mutation-checked: eleven deliberately injected bugs (off-by-one on the window end, notice, horizon and cap, closed-range overlap, UTC instead of local dates, unmerged touching windows, grid anchored to the window, closures applied before extra hours, and others) are each caught by the property tests alone. Clock changes are covered by an example test with `America/New_York`.

## 3. Component tests (React Testing Library)

Test behaviour a user can see: labels associated with inputs; error messages tied with `aria-describedby`; focus moves to the error summary on invalid submit; stepper preserves values when going back; dialogs trap and return focus; keyboard operation of pickers. Use `getByRole`/`getByLabelText`; avoid implementation details and snapshot overuse. Run axe on each component story/test.

## 4. Conventions

Arrange–Act–Assert; one behaviour per test; descriptive names (`rejects_overlapping_approval`); builders for data; no real clock, network or database; tests colocated with code; fast (whole unit suite in seconds).

## 5. Coverage

Report coverage to find untested branches in domain code; do not set a global percentage target. Domain modules are expected to be effectively fully covered; UI glue is not.
