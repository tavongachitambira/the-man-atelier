# Architecture Decision Records (ADR)

> **Purpose:** Register of significant technical decisions with honest statuses. **ADR-0001–0006, 0011 and 0013 were accepted as written on 2026-12-09; the others are not yet signed off.**
> **Status:** Draft v0.1 · 2026-12-07 · updated 2026-12-09
> **Related:** [System overview](../system-overview.md) · [Technology stack](../technology-stack.md) · [Open questions](../../00-start-here/open-questions.md)

## Statuses

| Status | Meaning |
|---|---|
| **Accepted** | Stated as a constraint in the original brief, or signed off as written by the developer (date recorded in the ADR). |
| **Proposed** | Recommended with reasoning; awaiting sign-off. |
| **Needs evaluation** | Cannot be decided responsibly without a spike or owner input; options and criteria recorded. |
| **Superseded** | Replaced by a later ADR. |

## Register

| ADR | Decision | Status | Depends on | Spike / input needed |
|---|---|---|---|---|
| [0001](0001-use-nextjs.md) | Next.js App Router + TypeScript | **Accepted** (2026-12-09) | — | Re-check current major and advisories |
| [0002](0002-use-postgresql-and-prisma.md) | PostgreSQL + Prisma, raw SQL for conflict-critical paths | **Accepted** (2026-12-09) | 0006 | Prisma + exclusion-constraint spike |
| [0003](0003-monorepo-pnpm-turborepo.md) | Monorepo with pnpm + Turborepo and a package-justification test | **Accepted** (monorepo per brief; tooling and package set 2026-12-09) | — | — |
| [0004](0004-modular-monolith.md) | Modular monolith | **Accepted** (2026-12-09) | 0003 | — |
| [0005](0005-single-web-app-with-admin-route-group.md) | One web app; admin as a route group (optionally its own hostname) | **Accepted** (2026-12-09) | 0004, 0012 | — |
| [0006](0006-owner-approved-booking-model.md) | Owner-approved booking with DB-enforced overlap prevention | **Accepted** (approval rule per brief; mechanism 2026-12-09) | 0002 | Concurrency test spike |
| [0007](0007-authentication-strategy.md) | Authentication library and flows | **Accepted** (2027-01-02, owner login) | 0005 | Customer accounts (R2) wait on Q-063 |
| [0008](0008-payments-razorpay-and-phasing.md) | Razorpay, phased to R2 | Proposed | Q-040 | Owner's gateway status |
| [0009](0009-media-storage-and-delivery.md) | Media provider and private delivery | **Needs evaluation** | — | Provider spike, pricing |
| [0010](0010-notifications-outbox-and-channels.md) | Outbox, email, WhatsApp links; API later | Proposed (email provider: needs evaluation) | 0004 | Email provider choice |
| [0011](0011-money-and-time-handling.md) | Integer paise, UTC storage, IST display | **Accepted** (2026-12-09) | — | — |
| [0012](0012-hosting-and-environments.md) | Hosting, database host, scheduler, environments | **Needs evaluation** | Q-041, Q-061 | Cost and region check |
| [0013](0013-api-surface-actions-vs-route-handlers.md) | Server Actions for first-party forms; route handlers for webhooks/jobs/external clients | **Accepted** (2026-12-09) | 0001 | — |

## Template

```
# ADR-NNNN: Title
Status · Date · Deciders
Context → Decision → Alternatives considered → Consequences/trade-offs → What could change this → References
```

New ADR numbers are never reused. A superseded ADR stays in place with a link to its successor.
