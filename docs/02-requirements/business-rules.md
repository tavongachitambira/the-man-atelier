# Business Rules

> **Purpose:** Domain rules the system must enforce, separate from UI and technology. Values the owner must supply are `TBD (Q-nnn)` and configurable.
> **Status:** Draft v0.1 · 2026-12-07 · The approval rule is **given** (brief); mechanisms are **Proposed**
> **Related:** [Functional requirements](functional-requirements.md) · [ADR-0006](../05-architecture/adr/0006-owner-approved-booking-model.md) · [Open questions](../00-start-here/open-questions.md)

## 1. Appointment lifecycle

```mermaid
stateDiagram-v2
  [*] --> REQUESTED: customer submits
  REQUESTED --> APPROVED: owner approves (overlap re-checked)
  REQUESTED --> REJECTED: owner rejects
  REQUESTED --> COUNTER_OFFERED: owner proposes alternatives
  COUNTER_OFFERED --> APPROVED: customer accepts (re-checked)
  COUNTER_OFFERED --> EXPIRED: no answer in time
  COUNTER_OFFERED --> CANCELLED: customer declines
  REQUESTED --> EXPIRED: no decision by expires_at
  REQUESTED --> CANCELLED: customer withdraws
  APPROVED --> CANCELLED: customer (within policy) or owner
  APPROVED --> RESCHEDULED: linked new request approved
  APPROVED --> COMPLETED: owner, after start
  APPROVED --> NO_SHOW: owner, after start + grace
  REJECTED --> [*]
  EXPIRED --> [*]
  CANCELLED --> [*]
  RESCHEDULED --> [*]
  COMPLETED --> [*]
  NO_SHOW --> [*]
```
R3 may add `AWAITING_DEPOSIT` between `REQUESTED` and `APPROVED` if deposits are adopted (Q-023).

## 2. Booking rules

| ID | Rule |
|---|---|
| BR-BKG-001 | A request does **not** block the calendar. Only `APPROVED` appointments and owner blocks do. |
| BR-BKG-002 | Approval fails if the (possibly adjusted) interval overlaps another active schedule entry. The owner sees the conflict. |
| BR-BKG-003 | A start time is offerable only if `[start, start + duration + buffer)` fits inside working hours, avoids active entries, respects minimum notice *(Q-015)*, horizon and slot granularity. |
| BR-BKG-004 | `expires_at = submitted_at + reply window` *(Q-020)*. A request whose requested start falls inside the minimum-notice window or the past is also expired. |
| BR-BKG-005 | Open-request cap per contact: 2 if verified, 1 if unverified (**proposed**). A contact is verified when the manage link is first opened. |
| BR-BKG-006 | If the owner changes duration or price estimate at approval, the approval message shows the change; the customer may cancel without charge until the cancellation cut-off. |
| BR-BKG-007 | A reschedule creates a new linked request; the original remains `APPROVED` until the new one is approved. If the new one is rejected or expires, the original stands. |
| BR-BKG-008 | Customer self-cancellation is allowed until the cut-off *(Q-022)*; later the manage page shows how to contact the owner. No automated fee in R1. |
| BR-BKG-009 | `NO_SHOW` may be set only after start + grace *(TBD)*; `COMPLETED` only after start. |
| BR-BKG-010 | A counter-offer expires after *(TBD)* hours; each alternative is re-checked when accepted. |
| BR-BKG-011 | A request holds 1–3 services; total duration is the sum plus one buffer per service unless the service says otherwise. |
| BR-BKG-012 | Rejection and expiry never reveal other customers' data or why a slot is taken. |
| BR-BKG-013 | Availability text must be honest: "Available to request" — never scarcity claims ("only 1 left") ([S22](../01-product/research/bibliography.md)). |

**How BR-BKG-003 is implemented (Slice 1).** The availability engine offers a start when all of these hold, using the settings in `business_profile` and the hours in `availability_rule` and `availability_exception` ([data dictionary](../06-database/data-dictionary.md)). These definitions are the engine's, fixed so the rule can be tested; the *numbers* (notice, horizon, granularity, cap, hours) stay the owner's decision *(Q-015)* and are seeded only as labelled DEV DEFAULTS.

1. Its local date is today or later and no later than today + the horizon (a horizon of N days means today plus N more).
2. It is at or after now + the minimum notice (the boundary instant itself is offered).
3. It is on the slot grid: a multiple of the granularity after local midnight.
4. The whole blocked interval, **buffer included**, lies inside one working window: a booking never spans a break or the end of the day, and the buffer must also fit before the window closes.
5. It overlaps no active schedule entry; ranges are half-open, so an entry that ends exactly when the booking starts does not block it.
6. Its local date has not reached the daily cap, if one is set. Only appointments count, by the local date they start; owner blocks do not.

Working windows for a date are the weekly windows that apply (weekday and validity dates) plus extra-hours exceptions, minus closures; a whole-day closure wins over everything.

## 3. Pricing and display rules

| ID | Rule |
|---|---|
| BR-PRC-001 | Every service has a price type: `FIXED`, `FROM`, `RANGE`, `CONSULTATION`. `FROM`/`RANGE` list the factors that move the price. |
| BR-PRC-002 | Displayed prices are tax-inclusive INR *(Q-035)*; money is an integer number of paise. |
| BR-PRC-003 | The total, deposit (if any) and cancellation terms are visible before submission or payment. No drip pricing. |
| BR-PRC-004 | A price-reduction claim shows the prior price rule once discounts exist (R3; [S27](../01-product/research/bibliography.md), verify). |

## 4. Commerce rules (R2)

| ID | Rule |
|---|---|
| BR-COM-001 | Totals are computed server-side; the client never supplies an amount. |
| BR-COM-002 | Stock is reserved for a limited payment window *(proposed 15 min)* and decremented atomically. Unpaid reservations release automatically. |
| BR-COM-003 | An order is `PAID` only after server-verified payment confirmation. |
| BR-COM-004 | Product pages show mandatory declarations and best-before/expiry where applicable ([S27](../01-product/research/bibliography.md)). |
| BR-COM-005 | Refunds follow the published policy *(Q-033)* and are issued only by the owner, with a reason, in the audit log. |
| BR-COM-006 | Gateway fees are not added to the customer's price as a hidden surcharge. |

## 5. Data and consent rules

| ID | Rule |
|---|---|
| BR-DAT-001 | Customer reference images are private, stripped of location metadata, and deleted after a retention period tied to the appointment *(see [privacy](../08-security-and-compliance/privacy-and-data-protection.md))*. |
| BR-DAT-002 | A client photo is public only with a stored release. Minors' images are never published without verifiable parental consent ([S21](../01-product/research/bibliography.md)). |
| BR-DAT-003 | Marketing messages require separate opt-in; transactional messages do not. |
| BR-DAT-004 | The owner can export or erase a customer's data on request, except records the law or accounting requires the owner to keep. |
| BR-DAT-005 | The customer record stores the minimum needed: name, contact, consultation answers, history, consents. No date of birth, ID numbers or payment-card data. |
