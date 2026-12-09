# Business (Owner) Problem Register

> **Purpose:** Identify the owner's operational problems and decide which need software, which need a policy, and which need a process.
> **Status:** Draft v0.1 · 2026-12-07 · **All items are hypotheses** until the owner is interviewed (Q-042, Q-060)
> **Related:** [Customer problems](customer-problems.md) · [Feature list](../feature-list.md) · [Open questions](../../00-start-here/open-questions.md)

**Classification:** **SW** software solves it · **POL** a business policy solves it (software only displays/enforces it) · **PRO** an operating routine solves it · **MIX** more than one.

| ID | Problem | Why it happens | Kind | Response | Release |
|---|---|---|---|---|---|
| B-01 | Managing appointments manually (chat, calls, notes) | No single source of truth; owner is hands-on with clients | SW | Request inbox + calendar as the system of record. F-ADM-02, F-ADM-03 | R1 |
| B-02 | Handling changes (reschedule, cancel) | Each change is a conversation | MIX | Self-service manage link + policy window. F-BKG-06, F-BKG-07 | R1 |
| B-03 | Scheduling conflicts and double-booking | Memory-based calendar; durations vary with hair | SW | Database-enforced no-overlap for approved appointments; conflict view; owner-adjustable duration. [ADR-0006](../../05-architecture/adr/0006-owner-approved-booking-model.md) | R1 |
| B-04 | Slow response while working with a client | One person, hands busy | MIX | Alerts with one-tap review; SLA text; expiry; optional assistant access (Q-063) | R1 |
| B-05 | Tracking customers (history, preferences, consents) | Scattered notes | SW | Customer records with history, notes, consent log. F-ADM-07 | R1 |
| B-06 | Cancellations and no-shows | No deterrent, no reminders | MIX | Reminders (SW); cancellation/no-show **policy** (POL, Q-022); deposits later (Q-023) | R1 → R3 |
| B-07 | Keeping prices and service info consistent | Menu in several places (Instagram, chat, paper) | SW | One service catalogue feeding the site, request form and emails. F-ADM-05 | R1 |
| B-08 | Updating product info and stock | Manual and error-prone | SW | Product + inventory admin; batch/expiry fields for compliance. F-ADM-10, F-ADM-11 | R2 |
| B-09 | Tracking orders, payments, refunds | Ad-hoc | SW | Order management, gateway reconciliation. F-ADM-12 | R2 |
| B-10 | Handling enquiries | Questions arrive on several channels | MIX | Contact form + WhatsApp deep link; FAQ reduces volume (PRO: one inbox routine) | R1 |
| B-11 | Managing reviews and testimonials | No system; consent unclear | MIX | Consent capture (PRO/POL) + moderation tool (SW). F-ADM-15 | R3 |
| B-12 | Understanding performance | No data | SW | Small dashboard: requests, approval time, no-shows, revenue/orders. F-ADM-13 | R1 → R2 |
| B-13 | Compliance burden (privacy, e-commerce rules, GST, product labelling) | New rules landing 2026–27 | MIX | Compliance-by-design in software; legal review is a **PRO** task outside the platform. [Legal](../../08-security-and-compliance/legal-and-regulatory-considerations.md) | R1 → R2 |
| B-14 | Fulfilment of physical products (packing, courier, returns) | A store is an operations business | PRO/POL | **Software cannot fix this.** Decide model first (pickup vs ship; Q-032) | R2 gate |

## What software should *not* try to solve

- **Fulfilment logistics** (B-14) and **product sourcing** — decide policy before building checkout.
- **Staff management/payroll** — there are no employees (brief).
- **Accounting** — export orders/payments; do not rebuild accounting software (Q-044).

## Challenge to the brief

The brief lists a full store as a primary stream. Operating one is the largest *operational* jump in the project (B-14). That is why [roadmap](../roadmap.md) phases commerce after the booking core and gates R2 on the owner's answers to Q-030 to Q-036.
