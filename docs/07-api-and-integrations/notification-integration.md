# Notification Integration

> **Purpose:** What is sent, to whom, when and through which channel; plus delivery, consent and testing rules.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed ([ADR-0010](../05-architecture/adr/0010-notifications-outbox-and-channels.md)). Provider pricing, WhatsApp Business Platform rules and SMS sender registration were **not verified** in this pass.
> **Related:** [Backend architecture §3](../05-architecture/backend-architecture.md) · [Functional requirements §4](../02-requirements/functional-requirements.md) · [Privacy](../08-security-and-compliance/privacy-and-data-protection.md)

## 1. Catalogue

| Event | To | Channel | When | Dedupe key | Content notes |
|---|---|---|---|---|---|
| Request received | Customer | Email | Immediately | `ack:{appointmentId}` | Reply window, summary, manage link; no marketing |
| New request | Owner | Email + WhatsApp link | Immediately | `owner-new:{id}` | Link to inbox; link to message the customer |
| Reply window 50% / 90% | Owner | Email | At threshold | `sla50:{id}` / `sla90:{id}` | One each |
| Approved | Customer | Email (+ calendar file) | On approval | `approved:{id}:{version}` | Any changed duration/estimate stated plainly |
| Rejected | Customer | Email | On decision | `rejected:{id}` | Kind wording; reason if the owner chose to share |
| Alternatives proposed | Customer | Email | On decision | `counter:{id}:{n}` | One-tap accept/decline; deadline |
| Expired | Customer | Email | At expiry | `expired:{id}` | Apology + rebooking link |
| Cancelled | Both | Email | On cancel | `cancel:{id}` | Calendar cancellation |
| Reschedule outcome | Customer | Email | On decision | `resched:{id}:{to}` | Updated calendar file |
| Reminder 24 h (optional 2 h) | Customer | Email | 24 h before | `rem24:{id}` | Preparation notes; manage link; not sent outside sensible hours |
| Order events *(R2)* | Customer | Email | Per status | `order:{id}:{status}` | Invoice, tracking, policy summary |
| Low stock / payment failure *(R2)* | Owner | Email | Threshold / event | per event | — |
| Review request *(R3)* | Customer | Email | After completion | `review:{id}` | Opt-in/consent respected |

## 2. Rules

- **Transactional vs marketing** are separate. Marketing requires its own opt-in and carries an unsubscribe; transactional mail does not market.
- No open-tracking pixels or click-tracking redirects in transactional mail (privacy); plain-text alternative always.
- Reminders respect sensible local hours.
- **Calendar file:** stable `UID` per appointment; `SEQUENCE` incremented on change; `METHOD:REQUEST` for approval/update and `CANCEL` for cancellation; times in UTC with a clear IST label in the body.
- **WhatsApp click-to-chat:** `https://wa.me/<number-in-international-format>?text=<url-encoded message>`; pre-filled text contains only the appointment reference and a polite opener, never personal details beyond what the owner already sees.
- Suppression: bounces and complaints from provider webhooks suppress further sends and show in the admin.
- Deliverability: SPF, DKIM, DMARC configured on the business domain before launch ([quality gates](../09-testing-and-quality/quality-gates.md)).

## 3. Delivery guarantees and observability

At-least-once via the outbox with idempotent handlers; retries with back-off; after the limit the row is `FAILED` and visible to the owner with a retry action. Metrics: queue age, delivery rate (M-12), bounce rate. Alerts when the outbox is stuck or delivery drops.

## 4. R3 options

WhatsApp Business API templates (requires a provider, business verification, template approval, opt-in records and per-message fees — verify before committing) · PWA web push for the owner. Neither replaces email.

## 5. Testing

Mailpit locally and in CI; assert subject, recipients, links, calendar file, dedupe on retry, suppression behaviour ([test cases](../09-testing-and-quality/test-cases.md)).
