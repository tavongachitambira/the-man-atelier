# Deployment Architecture

> **Purpose:** Where the system runs, how environments differ, and the network, DNS, TLS and secrets arrangements. The hosting choice itself is open ([ADR-0012](../05-architecture/adr/0012-hosting-and-environments.md)).
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Provider prices, regions and terms were **not verified**.
> **Related:** [Architecture diagrams §7](../05-architecture/architecture-diagrams.md) · [CI/CD](ci-cd.md) · [Backup and recovery](backup-and-recovery.md)

## 1. Environments

| Environment | Purpose | Data | Notes |
|---|---|---|---|
| Local | Development | Fake seed | Docker Compose: PostgreSQL + Mailpit |
| Preview (per PR) | Review, E2E, DAST | Fake seed, branch/ephemeral database | Never receives production secrets or data |
| Production | Live | Real | Managed database with point-in-time recovery; monitored |
| Staging *(optional)* | Pre-production rehearsal | Anonymised or fake | Only if preview proves insufficient |

## 2. Runtime topology (illustrative)

One application deployment (Next.js) · one managed PostgreSQL (primary only; a replica is a later scaling step) · media CDN · scheduler calling authenticated job endpoints · error tracking and uptime monitoring. Runs in or near an Indian region if the provider offers one (A-012, unverified).

## 3. Portability

Keep a documented **standalone container build** (Dockerfile or equivalent) tested in CI so the app can move between a managed platform and a VPS in about a day. Avoid platform-only features unless they are behind an adapter or flag.

## 4. Domain, DNS and email authentication

| Item | Requirement |
|---|---|
| Domain | Owned by the **owner's** account at the registrar; developer has delegated access only |
| DNS | A/AAAA or CNAME to the host; `www` → apex (or the reverse) redirect decided once; HTTP → HTTPS redirect |
| TLS | Managed by the host; HSTS enabled after verification (consider preload only with care) |
| Email | **SPF, DKIM, DMARC** for the sending domain before launch; a monitored `reply-to`/contact mailbox |
| Admin hostname | Optional `admin.<domain>` ([ADR-0005](../05-architecture/adr/0005-single-web-app-with-admin-route-group.md)) |

## 5. Secrets and configuration

Stored in the host's secret manager; separate sets per environment; documented rotation; no secrets in the repository or build logs ([environment variables](../10-development/environment-variables.md)). Migrator credentials exist only in the deploy step.

## 6. Hardening

Security headers and CSP at the app; host-level WAF/DDoS protection if available; rate limiting in the app; automatic dependency and base-image updates reviewed; least-privilege tokens for CI and deploy; database not publicly reachable except through the host's secure path.

## 7. Capacity and cost

Sized for A-005 with 10× headroom; costs reviewed per release against the owner's budget (Q-041). Vendor free tiers may restrict commercial use — **check terms before relying on them**.
