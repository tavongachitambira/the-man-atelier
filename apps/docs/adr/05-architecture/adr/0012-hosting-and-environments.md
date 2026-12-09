# ADR-0012: Hosting, database host, scheduler and environments

- **Status:** **Needs evaluation** · **Date:** 2026-12-07 · **Deciders:** owner (budget, residency), developer
- **Related:** [Deployment architecture](../../11-deployment-and-operations/deployment-architecture.md) · [CI/CD](../../11-deployment-and-operations/ci-cd.md)

## Context
Prices, regions, free-tier commercial-use terms and cron granularity of hosting providers were **not verified** in this pass. Inputs missing: budget (Q-041), residency preference (Q-061), who maintains it (Q-064). Latency matters for Indian users (A-012, unverified).

## Options
| Option | For | Against / to verify |
|---|---|---|
| **A. Managed app platform + managed PostgreSQL** (e.g. a Next.js-focused platform and a hosted Postgres) | Lowest ops burden; preview deployments; managed backups/PITR | Free tiers may exclude commercial use; cron granularity; region near India; cost growth |
| **B. Single VPS in an Indian region** (Docker Compose: Next.js standalone, PostgreSQL, reverse proxy) | Cheapest and most portable; in-region | Owner/developer runs patching, backups, TLS, monitoring; single point of failure |
| **C. Cloud provider (compute + managed DB, Mumbai)** | Control, in-region, managed DB | More setup and cost; cloud skills |
| D. Edge/worker runtimes | Fast edge | Postgres/Prisma constraints and complexity at this stage |

## Decision procedure
At R0, score A vs B (and C if skills allow) on: monthly cost at A-005 volume, in-region latency, managed backups with point-in-time recovery, preview environments, scheduler support for the jobs in [backend architecture §3](../backend-architecture.md), terms for commercial use, exit portability, security controls (WAF, DDoS). Provisional lean: **A** if the budget and terms fit, because it minimises operations for a solo owner; **B** if cost dominates and the developer will operate it. Either way: keep a documented **standalone container build** so moving hosts is a day's work.

## Environments
Local (Docker Compose: PostgreSQL + Mailpit) · Preview per pull request (branch database) · Production. A persistent staging environment is optional; preview + production is the default.

## What could change this
Q-041, Q-061, Q-064; a provider term change; the need for a long-running worker.
