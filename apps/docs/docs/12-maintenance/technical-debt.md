# Technical Debt Register

> **Purpose:** Debt accepted **on purpose** to ship R1 sensibly, each with the trigger that says "pay it now". Unplanned debt is added as it appears.
> **Status:** Living · 2026-12-07
> **Related:** [ADR register](../05-architecture/adr/README.md) · [Future improvements](future-improvements.md) · [Risk register](../01-product/risk-register.md)

| ID | Debt | Why accepted | Pay-off trigger | Cost of delay |
|---|---|---|---|---|
| TD-01 | Admin inside the public app ([ADR-0005](../05-architecture/adr/0005-single-web-app-with-admin-route-group.md)) | One deploy, shared UI/auth | Separate security posture/cadence; assistant role; second stylist UX | Larger extraction later |
| TD-02 | Components in `apps/web` rather than `packages/ui` | One consumer | Second app/tool needs them | Mechanical move |
| TD-03 | PostgreSQL-backed rate limiter | No extra infrastructure | Abuse volume or latency | Possible hot-row contention |
| TD-04 | Cron-triggered jobs instead of a worker/queue | Simplicity at tiny volume | Jobs exceed platform limits or lateness alerts | Missed reminders |
| TD-05 | No persistent staging environment | Previews suffice | A release surprise that previews would not catch | Riskier releases |
| TD-06 | Raw SQL for the overlap constraint and a few queries | Prisma cannot express them | Raw SQL becomes a large share of queries | Two data-access styles |
| TD-07 | Email-only notifications; WhatsApp via links | Cost/complexity | Owner demand or low email engagement | Manual messaging load |
| TD-08 | English only; i18n-ready structure | Content workload | Q-004 answer | Retrofit cost grows with content |
| TD-09 | Visual regression limited to a few components | Noise vs value | Brand drift incidents | Manual review burden |
| TD-10 | Owner-only admin (no assistant role) | Least privilege | Q-063 | Owner cannot delegate |
| TD-11 | Manual payment reconciliation review (R2) before automation is trusted | Safety first | Order volume | Owner time |
| TD-12 | Availability computed per request (no precomputed cache) | Correctness over speed | p95 availability > 300 ms | Slow form |
| TD-13 | Single database primary, no replica | Volume | Read load or availability target | Outage exposure |

Review at every release gate; delete items when paid.
