# Security Overview

> **Purpose:** Security objectives, principles and the numbered security requirements that the rest of the documentation traces to.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. OWASP ASVS, Top 10, API Top 10 and Cheat Sheets are referenced standards **not re-fetched** ([bibliography §G](../01-product/research/bibliography.md)); map controls to the current edition at build time.
> **Related:** [Threat model](threat-model.md) · [Access control](access-control.md) · [Privacy](privacy-and-data-protection.md) · [Security testing](../09-testing-and-quality/security-testing.md)

## 1. Objectives

Protect (1) the **owner's admin account** and the integrity of the calendar, (2) **customers' personal data and photos**, (3) **payment integrity** (R2), (4) **availability** of the booking path, (5) **reputation** (no defacement, spam from our domain).

## 2. Principles

Deny by default · least privilege · defence in depth (UI → service → data layer → database) · authorize in the data layer, not only routing · minimise and expire data · fail closed, log, alert · boring dependencies, patched quickly · secrets never in code or client bundles · the repository is **public**, so nothing confidential is ever committed ([Q-007](../00-start-here/open-questions.md)).

## 3. Security requirements

| ID | Requirement | Rel | Verified by |
|---|---|---|---|
| SEC-001 | Owner access needs passkey or TOTP; no public admin sign-up | R1 | AC-ADM-06; TC-ADM-004 |
| SEC-002 | Authorization is enforced in application services and data access with deny-by-default; object-level checks for every owned record | R1 | IDOR matrix TC-SEC-001 |
| SEC-003 | Sessions: `HttpOnly; Secure; SameSite=Lax` cookies, rotation on login/privilege change, idle and absolute timeouts, revocation | R1 | TC-SEC-002 |
| SEC-004 | Capability tokens ≥ 128-bit random, stored hashed, scoped, expiring, revocable, uniform failure responses, never sent in a `Referer` header (`no-referrer`, or `strict-origin` where the page posts a form), noindex | R1 | AC-BKG-07; TC-SEC-003 |
| SEC-005 | Token-consuming links are scanner-safe (GET renders; POST changes state) | R1 | TC-SEC-004 |
| SEC-006 | Every input validated with shared schemas at the edge; unknown fields stripped; output via DTOs | R1 | Unit/integration tests |
| SEC-007 | Each Server Action treated as a public endpoint: authenticate, authorize, validate, rate-limit | R1 | TC-SEC-005 |
| SEC-008 | Rate limits and bot challenge on request submission, token lookup, sign-in, uploads | R1 | AC-BKG-04, AC-BKG-05 |
| SEC-009 | Database prevents overlapping active schedule entries; stock cannot go negative | R1 / R2 | AC-ADM-03; AC-COM-05 |
| SEC-010 | Idempotency keys for create-style operations; webhook events de-duplicated | R1 / R2 | AC-COM-03 |
| SEC-011 | Webhooks: verify signature on raw body, constant-time compare, replay tolerance | R1 / R2 | TC-SEC-006 |
| SEC-012 | Uploads: signed direct uploads, type/size limits, server-side verification, EXIF stripped for private images, private delivery with expiring URLs | R1 | TC-SEC-007 |
| SEC-013 | Security headers: nonce-based CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, frame-ancestors | R1 | TC-SEC-008 |
| SEC-014 | HTTPS everywhere; HTTP redirects; TLS managed by the host | R1 | Launch gate #8 |
| SEC-015 | Secrets only in host-managed environment variables; rotation procedure; secret scanning with push protection | R1 | CI; [incident response](../11-deployment-and-operations/incident-response.md) |
| SEC-016 | Separate database roles (migrator / app / read-only); `audit_log` insert-only | R1 | TC-SEC-009 |
| SEC-017 | Audit log for all owner state changes; auth events logged | R1 | AC-ADM-01 |
| SEC-018 | Logs and error reports contain no personal data, tokens or secrets; correlation ids only | R1 | TC-SEC-010 |
| SEC-019 | **Patch SLA:** critical framework/dependency advisories fixed ≤ 72 h; advisory alerts enabled; lockfile pinned and installed frozen | R1 | CI; RISK-07 |
| SEC-020 | Supply-chain controls: delay adopting brand-new releases (package-manager release-age setting — verify option name), review new dependencies, block install scripts by default, pin CI actions | R1 | CI review |
| SEC-021 | Backups encrypted, access-controlled, restore rehearsed | R1 | Restore drill |
| SEC-022 | Payment: server-computed amounts, hosted checkout, verified confirmation, refunds with re-auth, daily reconciliation | R2 | AC-COM-02, AC-COM-03, AC-COM-04, AC-COM-07 |
| SEC-023 | Data minimisation and retention jobs; erasure workflow | R1 | AC-LEG-02 |
| SEC-024 | Admin hardening: separate hostname option, stricter CSP, no admin links on public pages, `noindex` | R1 | TC-SEC-011 |
| SEC-025 | Responsible-disclosure contact published (`security.txt`) | R1 | Launch gate |

## 4. Framework-specific cautions (Next.js)

1. **Never rely on middleware/proxy alone for authorization** (framework-level bypasses have occurred); enforce in the data layer.
2. React Server Components were the target of a critical remote-code-execution flaw (CVE-2025-55182) disclosed Dec 2025, with an incomplete first fix and follow-on CVEs ([S38](../01-product/research/bibliography.md), [S39](../01-product/research/bibliography.md)). Track advisories for `react`, `react-server-dom-*` and `next`; upgrade on release of fixes; keep the lockfile fresh.
3. Server Actions are endpoints; keep them in server-only modules; do not capture secrets in closures; configure allowed origins if a proxy fronts the app.
4. Do not pass full database rows to client components; use DTOs and `server-only`.
5. `NEXT_PUBLIC_*` variables are public by design.

## 5. Secure development lifecycle

Threat-model changes that touch trust boundaries · security review checklist in PRs · SAST, dependency, secret and DAST checks in CI ([security testing](../09-testing-and-quality/security-testing.md)) · pre-launch review and, if budget allows, an independent penetration test of the admin and request flow · post-incident reviews feed back into this document.

### Implementation notes (Slice 0, 2026-12-12)

- **Supply chain (SEC-020, SEC-019):** `pnpm-workspace.yaml` sets `minimumReleaseAge` (7 days), `blockExoticSubdeps`, `strictDepBuilds`, `saveExact` and `trustPolicy: no-downgrade`; the lockfile is committed and installs are frozen; every dependency is an exact pin with the reason in the commit message. Install scripts are denied for `esbuild`, `prisma` and `@prisma/engines`. pnpm 12 rejects unknown settings, which is how the setting names were verified. `pnpm audit` found a high advisory in `effect` (ReDoS, reached only through the Prisma CLI) on 2026-12-12 and another in `mysql2` (SQL injection under a MySQL server mode, published 2026-12-21, same route) on 2026-12-25; each is fixed with an `overrides` entry and the audit was clean afterwards (KI-26). Two `trustPolicy` exceptions are recorded with reasons ([TD-18](../12-maintenance/technical-debt.md)).
- **Known gap:** the Prisma CLI downloads its schema engine from `binaries.prisma.sh` on first use, outside the package manager's controls. It is a development and CI tool, not part of the running app; vendoring or mirroring it is a possible hardening step.
- **Security-driven version choices:** React 19.3.1 (the fix for the critical React Server Components RCE, GHSA-xqc2-xf4c-x3h3, vulnerable `>=19.3.0 <19.3.1`); Next.js 16.5.3 (the newest release that was 7 days old when chosen, 2026-12-25; the 2026-12-15 security release fixed eight advisories in 16.5.2, so 16.5.1 and earlier are affected and 16.5.3 is not, see KI-23; all earlier advisories are fixed by 16.4.5); ESLint 10 because ESLint 9 is deprecated.
- **Headers and indexing (SEC-013, SEC-024):** baseline headers on every route (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, HSTS); `/admin`, `/manage` and `/book/received` add `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`; `/admin` and `/book/received` send `no-referrer`, and `/manage` sends `strict-origin`, which never includes the path (so never the token) and lets its form post without JavaScript ([KI-35](../12-maintenance/known-issues.md)); the whole development build is `noindex` until the launch checklist removes it. The nonce-based CSP is deferred ([TD-14](../12-maintenance/technical-debt.md)).
- **Configuration and logs (SEC-015, SEC-018):** the environment is validated at startup and an error names the variable but never prints its value; log lines are structured JSON with stable event names and no error text; the readiness endpoint reports only `ok` or `failed`.
- **Authentication:** none exists yet; the `/admin` route group is a static placeholder that returns no data (authentication is ADR-0007, Slice 3).
