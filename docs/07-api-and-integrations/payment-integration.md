# Payment Integration (R2; deposits R3 if wanted)

> **Purpose:** How online payments will work, so the data model and APIs are ready and the security rules are fixed before R2.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed ([ADR-0008](../05-architecture/adr/0008-payments-razorpay-and-phasing.md)). Fees are vendor-published ([S13](../01-product/research/bibliography.md), [S14](../01-product/research/bibliography.md)); **Razorpay API behaviour must be re-read in its developer docs at R2 start** ([bibliography §G](../01-product/research/bibliography.md)).
> **Related:** [Payment security](../08-security-and-compliance/payment-security.md) · [Use case UC-08](../03-users-and-experience/use-cases.md) · [Webhook rules](../05-architecture/integration-architecture.md)

## 1. Flow (order checkout)

1. Customer starts checkout (guest by default) → server recomputes totals from stored prices and shipping rules, **reserves stock with a TTL**, creates the local order `PENDING_PAYMENT` and a gateway order for exactly that amount, using an idempotency key.
2. Browser opens the hosted gateway checkout (UPI intent/QR, cards, netbanking). **Card data never touches our servers.**
3. On return, the browser sends the gateway's response; the server **verifies the signature** with the secret and shows a provisional status page.
4. The **signed webhook** is the authoritative confirmation: verified on the raw body, de-duplicated by event id, then order → `PAID`, stock decremented, outbox events queued.
5. Failure/abandonment → reservation expires, stock released, customer can retry.

## 2. Rules

| Rule | Reason |
|---|---|
| Amount, currency and items come from the database, never from the client | Prevents price tampering |
| Order is `PAID` only after verified webhook (or verified server-side fetch of payment status) | Browsers can lie or close early |
| Webhook handler idempotent; tolerates replays and out-of-order events | Gateways retry |
| Idempotency keys on order creation and refunds | Double-click and retry safety |
| Gateway fees are **not** added as a surcharge | Honest pricing (BR-COM-006) |
| Refunds only by the owner, with a reason and re-authentication, audited | Fraud and error control |
| Daily reconciliation job compares gateway and local state, alerts on mismatch | Catches missed webhooks |
| Secrets (key id/secret, webhook secret) only in server environment, rotated | Secret hygiene |

## 3. States

Order states in [diagrams §5](../05-architecture/architecture-diagrams.md). Payment: `CREATED → AUTHORIZED/CAPTURED → REFUNDED (partial/full)` or `FAILED`; mapped from gateway events, never advanced by the client.

## 4. Deposits for appointments (R3, owner-gated, Q-023)

`REQUESTED → (owner approves) → AWAITING_DEPOSIT → (paid) → APPROVED`. The slot is held for a stated, short window; expiry releases it and tells the customer. Rejection of a paid request triggers an automatic refund path. Deposit terms are shown before submission ([P-09](../01-product/research/customer-problems.md)). Evidence that deposits reduce no-shows is vendor-reported only ([S31](../01-product/research/bibliography.md)–[S33](../01-product/research/bibliography.md)); decide with baseline data.

## 5. Pay-at-salon (R1/R2)

No gateway: the owner records payment manually (cash/UPI to the owner's own QR). Optional UPI QR display is a static image, not an integration.

## 6. Testing

Sandbox keys and test cards/UPI; simulate success, failure, delay, duplicate and out-of-order webhooks; tampered amount; replayed signature; refund flows; reconciliation mismatch ([test cases](../09-testing-and-quality/test-cases.md)). Never test with production keys.

## 7. Onboarding checklist (owner)

Business KYC and bank account (Q-002, Q-040) · settlement schedule and fee confirmation (promotional waivers end) · webhook endpoint and secret · refund policy text (Q-033) · invoice requirements (Q-035).
