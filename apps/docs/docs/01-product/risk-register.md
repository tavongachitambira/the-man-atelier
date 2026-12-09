# Risk Register

> **Purpose:** Track what could derail the project or harm the business, with mitigations and early-warning triggers.
> **Status:** Draft v0.1 · 2026-12-07 · Ratings are judgement (L/M/H); review at each gate
> **Related:** [Roadmap](roadmap.md) · [Constraints and assumptions](../02-requirements/constraints-and-assumptions.md) · [Threat model](../08-security-and-compliance/threat-model.md)

| ID | Risk | L | I | Mitigation | Trigger / early warning | Links |
|---|---|---|---|---|---|---|
| RISK-01 | Approval latency makes prospects book elsewhere | H | H | Reply-window promise, instant acknowledgement, one-tap alerts, reminders, expiry message, later auto-approve | Median time-to-decision above the promised window (M-03) | [P-05](research/customer-problems.md), ADR-0006 |
| RISK-02 | Content (photography, copy, consents) not ready | H | H | Content inventory in R0; launch only with real photos; placeholder policy | No photos by mid-R1 | Q-006, Q-052 |
| RISK-03 | E-commerce scope creep and fulfilment burden | M | H | Showcase first; R2 gate on Q-030–Q-036; fulfilment dry-run | Owner cannot answer Q-032 | [B-14](research/business-problems.md) |
| RISK-04 | Double-booking despite approval step | L | H | DB-level overlap constraint; transaction on approval; concurrency tests | Any M-09 incident | ADR-0006 |
| RISK-05 | Misreading Indian regulation (DPDP, e-commerce rules, GST, labelling) | M | H | Compliance-by-design; professional review before launch and before R2; cite primary texts | Review finds gaps late | [Legal](../08-security-and-compliance/legal-and-regulatory-considerations.md) |
| RISK-06 | Admin account takeover | M | H | Passkey/TOTP, rate limits, session controls, audit log, recovery plan | Failed-login spikes | [Access control](../08-security-and-compliance/access-control.md) |
| RISK-07 | Dependency/supply-chain vulnerability (e.g. RSC RCE precedent) | M | H | Patch SLA ≤ 72 h, pinned lockfile, release-age delay, advisory alerts | Critical advisory for framework | [S38](research/bibliography.md), [S39](research/bibliography.md) |
| RISK-08 | Single-developer capacity and bus factor | H | M | Small scope, boring stack, docs-as-code, HANDOFF.md, ADRs | Missed milestones | Q-060 |
| RISK-09 | Customers bypass the platform (WhatsApp/Instagram DMs) | M | M | Make the platform the easiest path; WhatsApp links *into* the flow, not away | Low request share vs chat | O-17 |
| RISK-10 | No-shows with no deposit | M | M | Reminders; policy; deposits R3 if baseline justifies | M-07 above owner's tolerance | Q-023 |
| RISK-11 | Spam/abuse of request form (slot hoarding, bots) | M | M | Rate limits, bot challenge, email verification, pending-request cap | Pending requests with unverified contacts | SEC-xx |
| RISK-12 | Personal data incident (photos, notes, contact) | L | H | Minimise data, private media, retention schedule, breach runbook (72 h Board report rule) | Any suspected exposure | [S18](research/bibliography.md) |
| RISK-13 | Client photos published without valid consent | M | H | Consent flag required to publish; release stored | Missing release | Q-052 |
| RISK-14 | Vendor price/term changes (gateway, email, hosting) | M | L | Adapter boundaries; cost review per release | Fee change notices | [S14](research/bibliography.md) |
| RISK-15 | Dark-pattern drift from growth tactics | L | M | Design review checklist; no countdowns/scarcity | Review fails | [P-16](research/customer-problems.md) |
| RISK-16 | Seasonal peak (weddings/festivals) overloads the owner | M | M | Min-notice and daily-cap settings; waitlist later | Pending queue growth | Q-060 |
| RISK-17 | MIT/public repo leaks business-confidential material | L | M | Docs and code only; secrets scanning; brand assets outside the repo | Secret scan hit | Q-007 |
| RISK-18 | Over-engineering the monorepo | M | M | Package-justification test ([repo structure](../10-development/repository-structure.md)) | Package with one consumer and no boundary reason | ADR-0003 |
