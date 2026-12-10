# System Overview

> **Purpose:** The architecture at a glance: drivers, shape, key decisions and evolution path. Detail lives in the linked documents and ADRs.
> **Status:** Draft v0.1 · 2026-12-07 · **Proposed.** Nothing here is built.
> **Related:** [Architecture design](architecture-design.md) · [Diagrams](architecture-diagrams.md) · [Technology stack](technology-stack.md) · [ADR register](adr/README.md)

## 1. Architectural drivers

| # | Driver | Consequence |
|---|---|---|
| 1 | **Booking integrity** — no double-booking, no lost requests | Relational DB with a database-enforced no-overlap constraint; transactions; idempotent jobs ([ADR-0006](adr/0006-owner-approved-booking-model.md)) |
| 2 | **Owner security and usability** — one high-value admin account used on a phone | Mobile-first admin, passkey/TOTP, authorization in the data layer, audit log |
| 3 | **SEO and speed** on mobile networks | Server-rendered/static public pages, responsive images, performance budgets |
| 4 | **Low operating burden and cost** for a one-person business | One deployable app, managed services, few moving parts |
| 5 | **Regulatory change** (DPDP, e-commerce rules) | Data minimisation, consent records, retention jobs, honest UI by design |
| 6 | **Room to grow** (more stylists, locations, apps) | Module boundaries and package triggers, not premature services |

Planning envelope A-005: ≤ 200 appointments and ≤ 100 orders a month. **Scale is not the hard problem; correctness and security are.**

## 2. Shape

A **modular monolith** ([ADR-0004](adr/0004-modular-monolith.md)): one Next.js application (`apps/web`) containing the public site, request flow, owner admin (route group) and API/webhook handlers, backed by PostgreSQL, with two shared packages (`database`, `validators`) in a pnpm/Turborepo monorepo ([ADR-0003](adr/0003-monorepo-pnpm-turborepo.md), [ADR-0005](adr/0005-single-web-app-with-admin-route-group.md)). Side-effects (email, later WhatsApp) go through a transactional outbox ([ADR-0010](adr/0010-notifications-outbox-and-channels.md)). Third-party services sit behind adapters.

```mermaid
flowchart LR
  subgraph Monorepo
    WEB[apps/web<br/>public + request flow + admin + handlers]
    DBP[packages/database<br/>schema, migrations, client]
    VAL[packages/validators<br/>Zod contracts]
  end
  WEB --> DBP
  WEB --> VAL
  DBP --> PG[(PostgreSQL)]
  WEB --> EXT[Email · Media/CDN · Payments R2 · Analytics · Monitoring]
```

## 3. Key decisions (statuses in the [register](adr/README.md))

Next.js App Router + TypeScript (0001) · PostgreSQL + Prisma, raw SQL where Prisma cannot express constraints (0002) · monorepo with a package-justification test (0003) · modular monolith (0004) · single app, admin as route group (0005) · owner-approved booking with DB-enforced overlap prevention (0006) · auth library to be chosen by spike (0007) · payments phased to R2 (0008) · media provider to be evaluated (0009) · outbox + email, WhatsApp links (0010) · integer paise and UTC storage (0011) · hosting to be evaluated (0012) · server actions for first-party forms, route handlers for webhooks and future clients (0013).

## 4. Quality attribute strategies

| Attribute | Strategy |
|---|---|
| Integrity | Constraints in the database, not only in code; atomic approval; atomic stock decrement; idempotency keys |
| Security | Defence in depth; deny-by-default authorization in the data-access layer; signed tokens; hardened admin; patch SLA ([security overview](../08-security-and-compliance/security-overview.md)) |
| Performance | Static/ISR for content; on-demand revalidation when the owner edits; small JS; image optimisation |
| Reliability | Outbox with retries; idempotent jobs; backups with rehearsed restore; health checks |
| Observability | Structured logs, correlation IDs, error tracking, business alerts ([monitoring](../11-deployment-and-operations/monitoring-and-logging.md)) |
| Evolvability | Pure domain code, module public APIs, extraction triggers ([§5](#5-evolution-path)) |

## 5. Evolution path

| Future need | What changes | Trigger (not before) |
|---|---|---|
| **More stylists** | Add `staff_id` to availability rules and schedule entries; per-staff overlap constraint; stylist selection UI; roles | A second person takes bookings |
| **More locations** | `location_id` and per-location hours/time zone; location pages | A second location opens |
| **More products/services** | Catalogue search, categories at scale | > ~200 SKUs or slow navigation |
| **Separate admin app** | Extract `apps/admin` + `packages/ui`, `packages/auth` | Different security posture or release cadence needed ([ADR-0005](adr/0005-single-web-app-with-admin-route-group.md)) |
| **Mobile app** | Expose a versioned REST API from the same services; add `packages/api` | A first non-web client is approved |
| **Background worker** | Move jobs to a long-running process with a queue | Jobs exceed platform time limits or volume grows |
| **More integrations** | New adapters behind existing ports | Case by case |
| **Greater scale** | CDN/caching, read replica, queue, then extract the hottest module | Measured p95 breaches, not predictions |

Multi-tenant SaaS (many businesses) is **a different product** and a non-goal ([scope](../01-product/scope-and-out-of-scope.md)).
