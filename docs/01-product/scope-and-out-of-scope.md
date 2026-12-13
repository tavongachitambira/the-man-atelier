# Scope and Out-of-Scope

> **Purpose:** Draw the line around the MVP (R1) and the product as a whole so scope changes are deliberate.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Feature list](feature-list.md) · [Roadmap](roadmap.md) · [Constraints and assumptions](../02-requirements/constraints-and-assumptions.md)

## 1. MVP (R1) definition

**The MVP is the smallest release that lets a stranger find the brand, trust it, request an appointment, and lets the owner decide and run the calendar from a phone — safely and legally.**

| In R1 | Why |
|---|---|
| Brand site: home, about, services and prices, service detail, portfolio (+ consented before/after), contact/hours/location, FAQ, policy pages | Trust and clarity ([P-01](research/customer-problems.md), [P-06](research/customer-problems.md)) |
| Guest appointment request with consultation questions, indicative availability, up to 3 reference photos (Should) | Core conversion ([P-02](research/customer-problems.md)–[P-04](research/customer-problems.md)) |
| Status/manage page via signed link: view, reschedule request, cancel | [P-05](research/customer-problems.md), [P-08](research/customer-problems.md) |
| Owner admin: secure login with MFA, request inbox (approve/reject/counter), calendar, availability, services, portfolio/content, customer records, completed/no-show, audit log | [B-01](research/business-problems.md)–[B-07](research/business-problems.md) |
| Email notifications and reminders; owner alerts with WhatsApp click-to-chat | [P-10](research/customer-problems.md), [B-04](research/business-problems.md) |
| Product **catalogue showcase** (no cart) | Presents the second stream without fulfilment risk |
| SEO basics, privacy-friendly analytics, privacy notice and consent log, policy pages, error monitoring, backups | [Quality gates](../09-testing-and-quality/quality-gates.md), DPDP readiness |

## 2. Out of the MVP (planned later)

Cart, checkout, Razorpay, orders, inventory, returns (R2) · customer accounts (R2) · reviews, rebooking nudges, WhatsApp API, deposits, discount codes, service finder, PWA push (R3) · auto-approve, loyalty, gift cards, referrals, AI drafting, waitlist, multi-stylist (R4).

## 3. Non-goals (not planned at all)

- A **marketplace** listing other stylists, or multi-tenant SaaS.
- In-salon **POS**, payroll, staff commissions, accounting.
- **Native mobile apps** (revisit via [future improvements](../12-maintenance/future-improvements.md) triggers).
- Customer-facing **AI chatbot** and face-shape recommender ([opportunity evaluation](research/opportunity-evaluation.md) §3).
- Live chat (WhatsApp links cover it).
- Dark-pattern growth tactics (countdowns, scarcity badges, pre-ticked extras).

## 4. Boundaries of this documentation phase

The documentation phase was research, planning and documentation only (brief §12). Implementation then started in vertical slices ([build sequencing](roadmap.md#21-build-sequencing-r1-implementation)); Slice 0 (the walking skeleton) was built on 2026-12-12 and the rest of the monorepo is still *specified* in [repository structure](../10-development/repository-structure.md).

## 5. Scope-change rule

A change needs: the problem ID it solves, the release it displaces or delays, an owner decision, and an updated [feature list](feature-list.md).
