# Integration Architecture

> **Purpose:** How the platform talks to third parties: boundaries, failure handling, webhooks, secrets and exit plans.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Third-party services](../07-api-and-integrations/third-party-services.md) · [Payment integration](../07-api-and-integrations/payment-integration.md) · [Notification integration](../07-api-and-integrations/notification-integration.md) · [Media storage](../07-api-and-integrations/media-storage.md)

## 1. Pattern

Every external service sits behind a **port** (interface owned by our module) and an **adapter** (vendor code). Domain code never imports a vendor SDK. Adapters translate vendor concepts and errors into our types, enforce timeouts, and are the only place vendor secrets are read.

## 2. Catalogue

| Integration | Release | Direction | Failure handling | Exit plan |
|---|---|---|---|---|
| Email (provider TBD) | R1 | out; delivery webhooks in | Outbox retry; failure visible | Swap adapter; DNS records are ours |
| Media/CDN (provider TBD) | R1 | out (signed uploads), CDN delivery | Uploads optional for requests; cached delivery | Keep originals export; adapter swap |
| Analytics (privacy-friendly) | R1 | out | Fire-and-forget; never blocks UI | Replace script; events are our taxonomy |
| Error monitoring/uptime | R1 | out | Never blocks requests | Replace SDK |
| WhatsApp click-to-chat | R1 | links only | None needed | n/a |
| Google Business Profile, maps | R1 | manual / link-out (no API, no key) | n/a | n/a |
| Payment gateway (Razorpay) | R2 | out; signed webhooks in | Verify, dedupe, reconcile | Provider interface; keep payment ids |
| WhatsApp Business API | R3 | out; status webhooks in | Template approval, opt-in, fallbacks to email | Channel strategy |
| SMS | Not planned | — | — | — |

## 3. Webhook rules

1. Verify the signature on the **raw body** with a constant-time comparison before any parsing.
2. Store the vendor event id with a unique constraint; ignore duplicates.
3. Respond 2xx quickly; do work in the same transaction only if it is short, otherwise enqueue.
4. Tolerate out-of-order and replayed events; derive state from the latest authoritative data, not from event order.
5. Reject events outside a timestamp tolerance where the vendor provides one.
6. Log event ids and outcomes, never payloads containing personal data.

## 4. Outbound call rules

Timeouts on every call; bounded retries with jitter; no retries for non-idempotent calls without an idempotency key; circuit-breaker-style "fail fast" flag after repeated failures; secrets via environment, rotated on a schedule and on suspicion.

## 5. Data shared with vendors

Minimum necessary, recorded in the [third-party register](../07-api-and-integrations/third-party-services.md) with purpose, data categories, location and contract/DPA status — required to answer DPDP questions about processors ([privacy](../08-security-and-compliance/privacy-and-data-protection.md)).
