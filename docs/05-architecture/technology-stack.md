# Technology Stack Evaluation

> **Purpose:** Evaluate each preferred technology against alternatives and record what is recommended, what still needs a spike, and what was and was not verified.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. **Versions are deliberately not pinned**: re-check current stable majors and advisories at the start of R1 (the RSC incident in [S38](../01-product/research/bibliography.md), [S39](../01-product/research/bibliography.md) shows why).
> **Related:** [ADR register](adr/README.md) · [Third-party services](../07-api-and-integrations/third-party-services.md) · [Constraints](../02-requirements/constraints-and-assumptions.md) C-009

| Concern | Recommendation | Alternatives considered | Why | Risks / what would change it | Verified | ADR |
|---|---|---|---|---|---|---|
| App framework | **Next.js (App Router)** | Astro (+ separate app for admin), React Router/Remix, SvelteKit, Nuxt | One codebase for SEO-critical pages, admin and handlers; large ecosystem; developer familiarity | Large attack surface and fast release cadence — a critical RCE in the RSC protocol needed urgent patches and a second round after an incomplete fix ([S38](../01-product/research/bibliography.md), [S39](../01-product/research/bibliography.md)). Mitigate with patch SLA ≤ 72 h and framework-free business logic. Switch if patching burden proves too high | Incident verified; current version **not** | [0001](adr/0001-use-nextjs.md) |
| Language | **TypeScript (strict)** | JavaScript | Type safety across schema → validators → UI | — | R | 0001 |
| Package manager | **pnpm workspaces** | npm, yarn | Fast, strict dependency isolation; release-age delay option for supply-chain defence (verify exact setting name in docs) | Tooling churn | R | [0003](adr/0003-monorepo-pnpm-turborepo.md) |
| Task runner | **Turborepo** | pnpm scripts only, Nx | Cached, ordered tasks (generate → build → test); brief preference | Little benefit at one app; keep config minimal | R | 0003 |
| Database | **PostgreSQL** | MySQL, SQLite/Turso, MongoDB | Strong integrity: exclusion constraints, row locks, transactions, JSONB | Needs a managed host with PITR | R | [0002](adr/0002-use-postgresql-and-prisma.md) |
| ORM / migrations | **Prisma** for CRUD and migrations; **raw SQL** for the conflict-critical paths | Drizzle, Kysely | Productivity, type safety, migrations | Prisma cannot express exclusion constraints or `tstzrange` natively → custom SQL migrations and raw queries; switch to Drizzle if raw SQL dominates. Check driver/adapter requirements of the current major | Not verified | 0002 |
| Styling | **Tailwind CSS** | CSS Modules, vanilla-extract | Token-driven utility styling; works with shadcn/ui | Class sprawl → components and tokens discipline | R | [0001](adr/0001-use-nextjs.md) |
| Components | **shadcn/ui** (Radix primitives) | Mantine, Chakra, React Aria directly | Accessible primitives, code you own | Copied code drifts; track upstream fixes | R | — |
| Authentication | **Better Auth** *(accepted for the owner login, 2027-01-02)* | Auth.js, Clerk, custom (WebAuthn/TOTP libraries) | Auth.js is now maintained by the Better Auth team and new projects are steered to Better Auth ([S36](../01-product/research/bibliography.md), [S37](../01-product/research/bibliography.md)); needs passkeys, TOTP, magic link, Prisma adapter | Library maturity; hosted option (Clerk) adds cost and lock-in | **Auth.js status verified** | [0007](adr/0007-authentication-strategy.md) |
| Media | **To be evaluated** (Cloudinary is the starting candidate) | ImageKit, Cloudflare Images/R2, Vercel Blob, S3 + CDN | Transformations, signed uploads, private delivery, metadata stripping | Pricing/limits and India delivery not verified | Not verified | [0009](adr/0009-media-storage-and-delivery.md) |
| Payments (R2) | **Razorpay** | Cashfree, PayU, PhonePe PG | UPI-first India market; 2% + GST standard fee ([S13](../01-product/research/bibliography.md), [S14](../01-product/research/bibliography.md)) | Owner's KYC and contract; promotional waivers expire | Fees verified (vendor) | [0008](adr/0008-payments-razorpay-and-phasing.md) |
| Email | **To be evaluated** (Resend is the starting candidate) | Amazon SES, Postmark, Brevo, ZeptoMail | Deliverability, price, DX, India routing | Pricing not verified; SPF/DKIM/DMARC required | Not verified | [0010](adr/0010-notifications-outbox-and-channels.md) |
| Validation | **Zod** | Valibot, ArkType | Shared client/server contracts | — | R | [0013](adr/0013-api-surface-actions-vs-route-handlers.md) |
| Dates | **Temporal** (native in Node 26, no dependency), confined to one file | Luxon; date-fns + tz; native `Date` | Avoid time-zone bugs; nothing to pin or audit | Needs Node 26+ at runtime (already required); reopen if hosting cannot provide it | verified (run on Node 26.14.0 and TypeScript 6.0.3, 2026-12-15) | [0011](adr/0011-money-and-time-handling.md) |
| Unit/component tests | **Vitest** + **React Testing Library**; **fast-check** for the availability engine | Jest | Fast, TS-native; property tests find slot edge cases | — | R | — |
| E2E | **Playwright** (mobile + desktop viewports) + axe | Cypress | Multi-browser, mobile emulation, trace viewer | — | R | — |
| Integration test DB | Real PostgreSQL via containers/compose | SQLite stand-in | The overlap constraint and locks only exist in PostgreSQL | CI time | R | — |
| Email in dev/test | Mailpit (local SMTP sink) | MailHog | Inspect real messages in E2E | — | R | — |
| Logging/monitoring | pino (JSON) + Sentry-type error tracking + uptime monitor | Datadog, Grafana stack | Right-sized | Vendor cost | R | — |

**Legend (Verified):** *verified* = read in this research pass ([bibliography](../01-product/research/bibliography.md)); **R** = standard knowledge/documentation to be re-read when the decision is finalised.

## Decisions that need a spike before sign-off

1. **Auth** (ADR-0007): passkey + TOTP + magic link + sessions + Prisma adapter + admin hardening, in a throwaway branch; criteria listed in the ADR. **Spike run 2026-12-12; outcome and recommendation are in the ADR, the decision is pending.**
2. **Prisma + exclusion constraint** (ADR-0002/0006): custom migration, raw-SQL approval path, integration test of concurrent approvals. **Migration and concurrency tests done in Slice 0** (see the ADR implementation notes); the raw-SQL approval path arrives in Slice 3.
3. **Hosting + scheduler** (ADR-0012): cost, Mumbai-region availability, cron granularity, preview databases.
4. **Media provider** (ADR-0009): private delivery, EXIF stripping, pricing at expected volume.
