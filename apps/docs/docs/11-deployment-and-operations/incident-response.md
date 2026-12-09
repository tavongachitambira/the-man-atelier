# Incident Response

> **Purpose:** What to do when something goes wrong: severities, first steps, runbooks, communication and learning.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Contact details are `TBD` and must be kept **outside the public repository**.
> **Related:** [Monitoring](monitoring-and-logging.md) · [Backup and recovery](backup-and-recovery.md) · [Privacy §3 breach](../08-security-and-compliance/privacy-and-data-protection.md) · [Threat model](../08-security-and-compliance/threat-model.md)

## 1. Roles

**Incident lead:** the developer (or whoever maintains the site; Q-064). **Business owner:** decides customer communication and accepts business trade-offs. Keep a private contact sheet for both and for vendor support.

## 2. Severity

| Level | Examples | Target response |
|---|---|---|
| **SEV1** | Data exposure; site down; double-booking reaching customers; payments wrong; admin compromise | Immediately; work until contained |
| **SEV2** | Core flow degraded (emails not sending, requests failing for some) | Within hours |
| **SEV3** | Minor defect, no customer impact | Next working day |

## 3. First 30 minutes

Acknowledge · record time and facts in a private log · contain (disable feature flag, revoke sessions/keys, block abusive traffic, take the form offline with a friendly notice) · preserve evidence (logs, audit rows) · decide who must be told · start the matching runbook.

## 4. Runbooks (summaries)

| Incident | Steps |
|---|---|
| **Site down** | Check provider status and recent deploy; roll back; verify DNS/TLS; check DB; communicate if > 15 min |
| **Emails not sending** | Check outbox `FAILED`/age and provider status; DNS authentication; retry; tell the owner to call/WhatsApp affected customers manually |
| **Double-booking detected** | Should be impossible: treat as SEV1; freeze approvals; inspect constraint and recent migrations; contact affected customers with sincere apology and alternatives; fix and add a regression test |
| **Payment mismatch / webhook failure (R2)** | Pause checkout if needed; replay webhooks idempotently; reconcile with the gateway; refund where required; communicate |
| **Suspected personal-data breach** | Contain; scope what data and whom; **inform affected individuals without delay and report to the Data Protection Board — with a detailed report within 72 hours — as summarised in [S18](../01-product/research/bibliography.md); verify the exact duties with counsel**; rotate credentials; document; post-incident review |
| **Leaked secret** | Treat as compromised: rotate immediately, revoke sessions, check logs for misuse, purge from history is not enough |
| **Critical framework/dependency CVE** | Apply the 72 h SLA: assess exposure, upgrade, redeploy, verify; re-run security tests; if exploitation is suspected treat as a breach ([S38](../01-product/research/bibliography.md), [S39](../01-product/research/bibliography.md)) |
| **Owner locked out** | Verify identity through a pre-agreed channel; use recovery codes; otherwise break-glass reset by the developer, logged and followed by credential rotation |
| **Abusive uploads/spam flood** | Tighten limits, enable stricter challenge, delete content, block sources |

## 5. Communication

Short, honest, specific: what happened, what it means for the customer, what we have done, what they should do, who to contact. Templates (to be written with the owner) for outage, delayed reply, double-booking apology, and data-incident notice. No speculation; no blame.

## 6. After the incident

Blameless review within a week: timeline, cause, what worked, what did not; actions with owners and dates; update runbooks, tests, [risk register](../01-product/risk-register.md), [threat model](../08-security-and-compliance/threat-model.md) and [known issues](../12-maintenance/known-issues.md).
