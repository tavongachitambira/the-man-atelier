# Use Cases

> **Purpose:** Step-level behaviour for the flows where mistakes are costly: main path, alternatives and failures.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [User stories](user-stories.md) · [Acceptance criteria](../02-requirements/acceptance-criteria.md) · [Architecture diagrams](../05-architecture/architecture-diagrams.md)

## UC-01 Submit an appointment request (R1)
**Actor:** Guest. **Pre:** Public site reachable. **Post:** Request `REQUESTED`; owner alerted; acknowledgement queued. **Covers:** FR-BKG-001, FR-BKG-002, FR-BKG-003, FR-BKG-004, FR-BKG-005, FR-BKG-006, FR-BKG-007.
1. Guest opens a service and chooses *Request an appointment*.
2. System shows services, indicative availability (unconfirmed), price type/range, policy and reply window.
3. Guest selects service(s), a preferred time and up to two alternates, enters contact details and optional consultation answers/photos.
4. System validates (inline), rate-limits, checks the open-request cap, stores the request with `expires_at`, writes outbox events.
5. System shows a confirmation screen: what happens next and by when.
- **Alt A1** Chosen time no longer free → show nearby times; keep entered data.
- **Alt A2** Photo upload fails → request can proceed without it; retry offered.
- **Exc E1** Cap or rate limit reached → clear message; nothing stored.
- **Exc E2** Email provider down → request still stored; outbox retries; owner sees the failure.

## UC-02 Owner approves a request (R1)
**Actor:** Owner. **Pre:** Authenticated with second factor. **Post:** `APPROVED`; interval reserved; customer notified. **Covers:** FR-ADM-003, FR-ADM-005, FR-ADM-014.
1. Owner opens the inbox and a request (oldest first).
2. Owner optionally adjusts duration or estimate and taps *Approve*.
3. System, in one transaction: re-checks overlap, writes the schedule entry, updates status, writes audit entry and outbox events.
4. System flags overlapping pending requests.
- **Exc E1** Overlap (including a concurrent approval) → refuse; show the conflicting entry; offer *propose alternatives*.
- **Exc E2** Request expired or cancelled meanwhile → refuse with the current status.

## UC-03 Owner rejects or proposes alternatives (R1)
**Actor:** Owner. **Post:** `REJECTED` or `COUNTER_OFFERED`. **Covers:** FR-ADM-004, FR-BKG-012.
1. Owner chooses a reason and optional note; optionally picks up to 3 alternative times from free slots.
2. System stores the decision and notifies the customer with accept/decline actions when alternatives exist.
- **Alt A1** Customer accepts → re-check overlap; on success `APPROVED`; on failure fresh alternatives are offered.
- **Exc E1** Alternatives lapse → `EXPIRED`.

## UC-04 Customer reschedules or cancels (R1)
**Actor:** Guest via manage link. **Covers:** FR-BKG-008, FR-BKG-009, FR-BKG-010.
1. Guest opens the link; the page shows only actions valid in the current state.
2. *Cancel*: allowed for `REQUESTED` any time and `APPROVED` before cut-off → `CANCELLED`; slot freed; both notified.
3. *Reschedule*: guest picks a new time → linked new request is created; original stays `APPROVED` until the new one is approved.
- **Exc E1** After cut-off → show how to contact the owner; no automated fee in R1.
- **Exc E2** Invalid/expired token → generic message; nothing disclosed.

## UC-05 Request expires (R1, system)
Scheduled job selects `REQUESTED` and `COUNTER_OFFERED` rows past `expires_at`, sets `EXPIRED` in one statement guarded by current status (safe to run twice), writes outbox events, and records a metric.

## UC-06 Owner publishes a portfolio item (R1)
Owner uploads image(s) → enters alt text and tags → if the image shows a client, attaches a consent record (otherwise publish is blocked) → saves → public pages revalidate. **Covers:** FR-ADM-009, FR-PUB-005.

## UC-07 Fulfil an erasure request (R1)
Owner finds the customer → *Erase*: system lists what will be removed vs retained and why → owner confirms (re-authentication) → system anonymises/deletes, keeps only legally required records, writes audit entry → customer notified. **Covers:** FR-LEG-003.

## UC-08 Place and pay for an order (R2)
```mermaid
sequenceDiagram
  actor S as Shopper
  participant W as Web app
  participant DB as Database
  participant G as Payment gateway
  S->>W: Checkout (cart id, idempotency key)
  W->>DB: Recompute totals, reserve stock (TTL)
  W->>G: Create gateway order (amount from DB)
  G-->>W: gateway order id
  W-->>S: Open gateway checkout
  S->>G: Pay (UPI/card/netbanking)
  G-->>W: Webhook (signed) payment.captured
  W->>W: Verify signature, de-duplicate event id
  W->>DB: Mark order PAID, decrement stock, outbox events
  W-->>S: Confirmation (also reachable after redirect)
```
- **Exc E1** Browser closes after paying → webhook still completes the order; confirmation reachable via order link.
- **Exc E2** Payment fails/abandoned → reservation expires; stock released.
- **Exc E3** Webhook arrives before redirect, or twice → idempotent.

## UC-09 Process a refund (R2)
Owner opens a paid order → chooses full/partial refund and reason → re-authenticates → system calls the gateway, records the refund, updates order, audits, emails the customer; webhook confirms. A mismatch between gateway and local state raises a reconciliation alert.
