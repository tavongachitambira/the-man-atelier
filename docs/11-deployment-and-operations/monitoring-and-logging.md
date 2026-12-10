# Monitoring and Logging

> **Purpose:** What is observed, how it is logged without leaking personal data, and which alerts protect the business.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Vendor choices TBD ([third-party register](../07-api-and-integrations/third-party-services.md)).
> **Related:** [Backend architecture §7](../05-architecture/backend-architecture.md) · [Goals and metrics](../01-product/goals-and-success-metrics.md) · [Incident response](incident-response.md)

## 1. Signals

| Signal | Tooling (examples) | Purpose |
|---|---|---|
| Structured logs (JSON) | pino → host log drain | Debugging, audit support |
| Errors | Error-tracking service with scrubbing | Fix defects |
| Uptime and synthetic checks | External uptime monitor | Availability (M-14) |
| Web vitals | Real-user monitoring/CrUX + Lighthouse CI | Performance (M-13) |
| Business metrics | DB queries/dashboard | M-03, M-05, M-09 |
| Job and outbox status | `job_run`, `outbox_event` | Reliability |
| Traces *(later)* | OpenTelemetry if needed | Deep diagnosis |

## 2. Logging rules

Every request/job logs a **correlation id**, route/operation, outcome, duration. **Never** log: emails, phone numbers, names, notes, tokens, secrets, request bodies with personal data, photo URLs. Use opaque ids. Redact at the logger and again in error-tracking `beforeSend`. Retain logs ≈ 30 days (proposed). A log-scrub test seeds fake PII and asserts it never appears (TC-SEC-010).

## 3. Synthetic checks

Home page, a service page, `/api/health`, and the request form render (every few minutes from outside); a daily synthetic request to a test contact verifies the full path including the outbox.

## 4. Alerts

| Alert | Condition (proposed) | Routes to |
|---|---|---|
| Site down | Check fails 2× | Developer (+ owner SMS/WhatsApp message by the owner's choice) |
| **Pending request too old** | Oldest `REQUESTED` > 75% of reply window | Owner (the app's own alert) |
| Outbox stuck/failures | Oldest pending > 10 min or `FAILED` count > 0 | Developer + visible in admin |
| Job late/failing | Missed 2 runs or error | Developer |
| Error spike | 5xx or exception rate above baseline | Developer |
| Auth anomalies | Failed-login or token-lookup spike | Developer |
| Webhook failures *(R2)* | Signature failures or processing errors | Developer |
| Reconciliation mismatch *(R2)* | Daily job finds differences | Owner + developer |
| Certificate/domain expiry | Under 21 days | Owner + developer |
| Backup failure | Missed or failed backup | Developer |

Alert fatigue is a risk: fewer, actionable alerts; each has a runbook ([incident response](incident-response.md)).

## 5. Dashboards and reviews

A small dashboard for the developer (health, errors, jobs, outbox) and the owner's admin dashboard (pending, today, week). Weekly look at errors and metrics for the first 8 weeks, then monthly; audit-log review quarterly.

## 6. Privacy

Analytics and monitoring are processors: minimum data, scrubbed, listed in the register, covered in the privacy notice.
