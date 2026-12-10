# Operation Catalogue

> **Purpose:** Every operation the system exposes, with transport, authentication, rate limiting and traceability. Names are working names; shapes follow [conventions](api-conventions.md).
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [API overview](api-overview.md) · [Functional requirements](../02-requirements/functional-requirements.md) · [Roles](../03-users-and-experience/user-roles-and-permissions.md)

**Transport:** **SA** Server Action · **RH** route handler. **Auth:** **Pub** none · **Tok** capability token (manage/order link) · **Own** owner session with second factor (**Own\*** = also needs recent re-authentication) · **Sig** verified signature · **Sec** shared secret · **Cust** customer session (R2). **Idem** = idempotency key required.

## Public and guest (R1)

| Operation | Transport | Auth | Rate limit | Idem | FR |
|---|---|---|---|---|---|
| `getAvailability(serviceIds, dateRange)` | SA/RH | Pub | per IP | — | FR-BKG-002 |
| `submitAppointmentRequest(input)` | SA | Pub + bot challenge | per IP + per contact | Idem | FR-BKG-001, FR-BKG-006, FR-BKG-007 |
| `getManagedAppointment(token)` | SA | Tok | per token + IP | — | FR-BKG-008 |
| `cancelAppointment(token)` | SA | Tok | per token | Idem | FR-BKG-009 |
| `requestReschedule(token, input)` | SA | Tok | per token | Idem | FR-BKG-010 |
| `respondToCounterOffer(token, offerId, accept)` | SA | Tok | per token | Idem | FR-BKG-012 |
| `requestNewManageLink(email)` | SA | Pub | strict per email + IP | — | FR-BKG-008 (always returns the same message) |
| `submitContactMessage(input)` *(if contact form is used)* | SA | Pub + bot challenge | per IP | — | FR-PUB-006 |
| `requestDataRights(type, contact)` | SA | Pub | strict | Idem | FR-LEG-003 |

## Owner admin (R1)

| Operation | Transport | Auth | Notes | FR |
|---|---|---|---|---|
| `listRequests(filter)` / `getRequest(id)` | SA | Own | oldest first; conflict flags | FR-ADM-002 |
| `approveAppointment(id, adjustments?)` | SA | Own | atomic overlap check | FR-ADM-003 |
| `rejectAppointment(id, reason, note?, alternatives?)` | SA | Own | may create counter-offers | FR-ADM-004 |
| `cancelAppointment(id, reason)` | SA | Own | releases entry; notifies | FR-ADM-011 |
| `markCompleted(id)` / `markNoShow(id)` | SA | Own | only after start (+ grace) | FR-ADM-011 |
| `createBlock` / `updateBlock` / `deleteBlock` | SA | Own | warns about affected appointments | FR-ADM-006 |
| `saveAvailability(rules, exceptions)` | SA | Own | | FR-ADM-007 |
| `saveService` / `reorderServices` / `toggleService` | SA | Own | triggers revalidation | FR-ADM-008 |
| `createUploadSignature(kind)` | SA | Own | public portfolio uploads | FR-ADM-009 |
| `savePortfolioItem` (alt text and consent required) | SA | Own | | FR-ADM-009, FR-PUB-005 |
| `saveCustomerNote` / `exportCustomer(id)` | SA | Own | | FR-ADM-010 |
| `eraseCustomer(id)` | SA | **Own\*** | audit, irreversible | FR-LEG-003 |
| `saveSettings` / `savePolicy(version)` | SA | Own | policy versioning | FR-ADM-012 |
| `retryNotification(id)` | SA | Own | failed outbox rows | FR-NTF-004 |
| `getDashboard()` / `listAudit(filter)` | SA | Own | | FR-ADM-013, FR-ADM-014 |
| Sign-in, second factor, passkey and recovery flows | per [ADR-0007](../05-architecture/adr/0007-authentication-strategy.md) | Pub → Own | strict limits | FR-ADM-001 |

## Jobs, webhooks, health

| Endpoint | Transport | Auth | Purpose |
|---|---|---|---|
| `POST /api/jobs/outbox-drain` | RH | Sec | Deliver notifications |
| `POST /api/jobs/expire-requests` | RH | Sec | Expire undecided requests; SLA reminders |
| `POST /api/jobs/send-reminders` | RH | Sec | 24 h / 2 h reminders |
| `POST /api/jobs/cleanup` | RH | Sec | Retention deletions |
| `POST /api/webhooks/email` | RH | Sig | Delivery, bounce, complaint events |
| `GET /api/health` | RH | Pub | Liveness (no secrets, no detail) |

## Commerce and accounts (R2)

| Operation | Transport | Auth | Idem | FR |
|---|---|---|---|---|
| `getCart` / `updateCart` | SA | Pub (cart token) | — | FR-COM-001 |
| `startCheckout(cartId, details)` | SA | Pub | Idem | FR-COM-002, FR-COM-003, FR-COM-006 |
| `POST /api/webhooks/payments` | RH | Sig | event id | FR-COM-004, FR-COM-005 |
| `getOrder(token)` | SA | Tok | — | FR-COM-007 |
| `requestReturn(token, items, reason)` | SA | Tok | Idem | FR-COM-009 |
| `reserveForPickup(variantId, appointmentId?)` | SA | Pub / Tok | Idem | FR-CAT-003 |
| `saveProduct` / `adjustStock(batch)` | SA | Own | — | FR-CAT-001, FR-CAT-002 |
| `updateOrderStatus` / `issueRefund(orderId, amount, reason)` | SA | Own / **Own\*** | Idem | FR-COM-007, FR-COM-009 |
| `POST /api/jobs/release-reservations`, `reconcile-payments` | RH | Sec | — | FR-COM-006, FR-COM-009 |
| Account: sign-in (magic link/OTP), `getHistory`, `requestDataRights` | SA | Pub → Cust | — | FR-ACC-001, FR-ACC-002 |
