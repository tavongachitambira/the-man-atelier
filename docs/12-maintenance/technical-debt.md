# Technical Debt Register

> **Purpose:** Debt accepted **on purpose** to ship R1 sensibly, each with the trigger that says "pay it now". Unplanned debt is added as it appears.
> **Status:** Living · 2026-12-07
> **Related:** [ADR register](../05-architecture/adr/README.md) · [Future improvements](future-improvements.md) · [Risk register](../01-product/risk-register.md)

Paid-off items stay in the table, struck through and marked, so references to them in the changelog and handoff notes keep resolving.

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
| TD-14 | Nonce-based CSP deferred; only static security headers are set (SEC-013) | A nonce forces dynamic rendering and needs the proxy file, which conflicts with static public pages ([frontend architecture §2, §11](../05-architecture/frontend-architecture.md)); Slice 0 has no inline scripts of its own | Slice 5 launch checklist, or the first third-party script or user-generated content | Weaker XSS containment |
| TD-15 | Import-boundary rules are specifier-based ESLint rules: no cycle detection, and a relative path that climbs from the application or data layer into another module is not seen. Domain code is covered (Slice 1): no monorepo package, framework, Node built-in, other module or application/data import, and no clock or randomness in non-test files; the rules and their tests prove it | No extra dependency; the common mistakes are caught, and domain purity, the part that matters most, is enforced | An import cycle between modules, or the first deliberate-looking relative climb in an application or data file; or before Slice 3 adds modules that depend on each other (add dependency-cruiser or eslint-plugin-boundaries then) | A cycle or a relative-path bypass lands unnoticed |
| TD-16 | CI has no package-store cache and no security stage (CodeQL, secret scanning, dependency audit, DAST) | Slice 0 scope was the minimum gating pipeline ([CI/CD §6](../11-deployment-and-operations/ci-cd.md)) | CI over 10 minutes, or before Slice 2 handles customer data | Slower feedback; scanning gaps |
| TD-17 | Plain CSS foundation; Tailwind and shadcn/ui are not installed | The UI is unbranded and trivial; no dependency without a reason | Slice 1 added about 300 lines of token-based CSS for two read-only pages and it is still manageable; revisit with the first interactive form (Slice 2) or the owner screens (Slice 3) | Rework if hand-written CSS grows |
| TD-18 | Held behind upstream: TypeScript 6.0.3 (7.x exists but has no JS compiler API for typescript-eslint and `next build`), Prisma 7.10.1 (8.0 is a release candidate), the `effect` override, the two `trustPolicy` exceptions (the Prisma CLI is published without provenance) | Tool compatibility and the supply-chain policy | typescript-eslint and Next support TypeScript 7; Prisma 8 is stable; every Prisma upgrade | Drift from current majors |
| TD-19 | ~~Type-aware lint limited to three promise rules~~ **Paid off in Slice 1:** the whole typescript-eslint `recommended-type-checked` set is enabled. The trial found 16 findings, all untyped `pg` rows in database tests, now typed; no source file had any | — | — | — |
| TD-20 | The public catalogue and availability pages have no rate limit: each request makes a few small database reads and an in-memory computation | One stylist, no traffic, nothing public yet | Before the public launch (Slice 5), or any sign of load; build it with the PostgreSQL-backed limiter the architecture describes | Someone can run up database load with repeated requests |
| TD-21 | `/services` and `/book` render per request (`connection()`), so every visit reads the database; there is no caching | Correct and simple for one stylist; the build must not need a database | Slice 5 (public launch), or when a page's response time matters | Needless load and slower pages under traffic |
| TD-22 | ~~No component or accessibility tests in CI~~ **Paid off in Slice 2 part 4b:** React Testing Library with axe-core for the form and confirmation, and Playwright (with axe-core, light and dark) for the guest journey including the manage page | — | — | — |
| TD-23 | The site navigation has no current-page marker (`aria-current`) and no mobile menu; the services page has no detail pages | Three links fit on any screen; detail pages are Slice 5 | Slice 5 (public brand site), or when the navigation grows beyond three links | Slightly harder orientation for assistive-technology users |
| TD-24 | The booking horizon has an upper bound only in the engine (3660 days), not as a database check | The settings form does not exist yet, so only a developer can set it | Slice 3 (the owner's settings form): validate to the same bound and add the CHECK | A very large value makes the engine refuse to offer anything (shown as "not configured") |
| TD-25 | The open-request caps (1 unverified, 2 verified; BR-BKG-005), the 30-day manage-token grace period and the rate-limit rules (`RATE_LIMIT_RULES`) are constants in code, and the reply window (Q-020) is a parameter the caller supplies | The caps are still "proposed", no owner settings screen exists, and a constant is easy to find and test | Slice 3, with the settings form (move them, and the reply window, into the business settings) |
| TD-26 | Old `rate_limit_bucket` rows are never deleted (the index on `refilled_at` is ready for it) | No scheduled jobs exist yet, and each row is a few dozen bytes | Slice 4, with the job runner |
| TD-27 | The outbox drain and its handlers are composed inside `booking` (`drainBookingOutbox`), because every event today is booking's | One consumer; a composition root of its own would be empty scaffolding | When another module emits events (Slice 4's reminders and owner alerts) |
| TD-28 | End-to-end tests run in Chromium only; no WebKit (iPhone Safari) or Firefox run | One engine keeps CI quick, and the journey uses plain forms | Before the public launch (Slice 5), or the first browser-specific bug | A Safari-only fault is found late |
