# Known Issues and Documentation Gaps

> **Purpose:** An honest list of what is incomplete, unverified, contradictory or risky in this documentation set, so nobody mistakes it for finished truth.
> **Status:** Living · 2026-12-07
> **Related:** [Research limits](../01-product/research/README.md) · [Open questions](../00-start-here/open-questions.md) · [Technical debt](technical-debt.md)

## 1. Evidence gaps

| ID | Gap | Impact | Next step |
|---|---|---|---|
| KI-01 | **No primary research** (no owner interview, customer research or analytics) | Every customer/business "problem" is externally evidenced, plausible or hypothesis | Owner interview; 10–15 customer conversations (Q-060, Q-054) |
| KI-02 | **Competitor evaluation is desk-based**; no first-hand mobile testing or screenshots of local stylist/salon sites | Site-pattern observations are secondary ([S35](../01-product/research/bibliography.md)) | Mobile screenshot audit of 6–8 local sites |
| KI-03 | Most price/effect claims are **vendor-reported**, mostly US/UK/AU | Not representative of India; fees change | Re-verify at decision time |
| KI-04 | **Not verified:** India internet/smartphone penetration; salon/hair-care market size; WhatsApp usage and Business pricing; GST rate on salon services; Cloudinary/Resend/hosting pricing and regions; SMS sender registration; Legal Metrology and cosmetics detail | Left as TBD rather than quoted from memory | Verify per ADR/R2 gate |
| KI-05 | Sources conflict on **Fresha's plan pricing** ([S03](../01-product/research/bibliography.md) vs [S04](../01-product/research/bibliography.md)–[S06](../01-product/research/bibliography.md)) and on the **DPDP notification day** (13 vs 14 Nov 2025) | Treated as unsettled | Check official pages |
| KI-06 | The E-Commerce Amendment Rules 2026 summary rests on **one secondary source** ([S27](../01-product/research/bibliography.md)) | Obligations for small sellers may differ | Read the Gazette notification; counsel |
| KI-07 | Standards and vendor docs (WCAG 2.2, OWASP, RFC 9457, Razorpay API, PostgreSQL, Prisma) were **named, not re-fetched** | Wording/versions may differ | Re-read at implementation |
| KI-08 | Individual DesignMotionHQ pattern pages were **not each fetched**; the supplied playbook represents them | Possible nuance lost | Review as needed |

## 2. Contradictions and tensions found in the brief (and how they were handled)

| ID | Tension | Handling |
|---|---|---|
| KI-09 | Brief says "do not invent the name" yet the repo/protocol use **"The Mane Atelier"**, and the repo is spelled `the-man-atelier` | Treated as a working name; Q-001 |
| KI-10 | Docs tree includes payment documents though payments are **not in the MVP** | Kept, marked R2/R3; no R1 payment code |
| KI-11 | Candidate tree has `apps/admin`, `packages/{ui,auth,config,api,types,utils}` but the brief says no packages without a clear responsibility | Package-justification test; most deferred or rejected ([ADR-0003](../05-architecture/adr/0003-monorepo-pnpm-turborepo.md)) |
| KI-12 | `tsconfig.base.json` and `packages/config` overlap | Root file only for now |
| KI-13 | "Auth.js or alternatives" — Auth.js is now in maintenance mode ([S36](../01-product/research/bibliography.md)) | ADR-0007 Needs evaluation |
| KI-14 | Brief lists accounts, deposits and payments for appointments but also owner approval — **order of operations undefined** | `AWAITING_DEPOSIT` state designed, owner-gated (Q-023) |
| KI-15 | Reviews/testimonials/before-after photos requested, but **consent** is required for client images | Consent gating built into requirements |
| KI-16 | The 20 Checks guide's legal notes are **UK/EU-specific** | Adapted to India with unverified items flagged ([legal](../08-security-and-compliance/legal-and-regulatory-considerations.md)) |
| KI-17 | **MIT licence + public repository** for a commercial business | Q-007; confidential data never committed |

## 3. Structural notes

- All 17 Mermaid diagrams were parsed with Mermaid's own parser (v11) with no errors; **visual rendering was not checked** — confirm they look right on GitHub.
- The documentation checker validates links, anchors, ID definitions/references and R1 traceability — **not factual accuracy**.
- R2 requirements are traced only where acceptance criteria and test cases already exist; the rest is completed at R2 start (shown as `—` in the matrix).
- `docs/` deviates from the supplied tree by adding `01-product/research/`, `risk-register.md`, `discovery-summary.md`; no supplied file was dropped.
- Size estimates in the roadmap are judgement (±50%).

## 4. Implementation (Slice 0, 2026-12-12)

| ID | Issue | Impact | Next step |
|---|---|---|---|
| KI-18 | **CI has not run on GitHub.** The push of `.github/workflows/ci.yml` was rejected: the fine-grained token lacked the *Workflows* permission. Every CI step was run locally except the Docker service container, the Prisma deploy path and drift check ([KI-20](known-issues.md)) and the checkout of a SHA-256 repository | The Slice 0 definition of done ("CI green") is **not met** until the workflow is on `main` and seen to pass | Give the token Contents and Workflows read/write (or push with your own credentials), push the `ci-workflow` commit, read the first run |
| KI-19 | The authoring sandbox had **no Docker**: `docker-compose.yml` (PostgreSQL 18 and Mailpit) and the compose steps in the environment setup were never run. PostgreSQL 18.7 ran directly from binaries for every test | The compose file is syntax-checked only | `docker compose up -d` on a machine with Docker; confirm the PostgreSQL 18 volume mount |
| KI-20 | `prisma migrate deploy`, `migrate diff` and the `prisma db seed` wrapper were **not run locally**: the engine host `binaries.prisma.sh` was unreachable (`generate` works with a placeholder). The harness applied the same migration SQL. The seed script itself was run directly (`tsx prisma/seed.ts`): it is idempotent and refuses unless `APP_ENV=local` | A mistake in the hand-written initial DDL (names, types, defaults) would show as drift only in CI | First CI run, or locally: `pnpm db:migrate && pnpm --filter @repo/database db:diff && pnpm db:seed` |
| KI-21 | The **SHA-256 object format** may not be supported by every tool (older Git, editors, integrations, GitHub features such as Dependabot or code scanning) | Unknown until each is used. `actions/checkout` v7 supports it by reading the repository's format, per its source | Confirm on the first CI run and when enabling each GitHub feature |
| KI-22 | ESLint 10 runs with three plugins whose peer ranges list ESLint 9 at most (`eslint-plugin-react`, `-jsx-a11y`, `-import`, shipped by `eslint-config-next`); the warning is silenced with `peerDependencyRules` | Worked in the lint run and a violation probe, but is not officially supported | Re-check when those plugins declare ESLint 10 |
| KI-23 | **Next.js security release due on 2026-12-15 (eight high, one medium, one low severity, on the 16.5.x line) was not yet published when checked** (2026-12-15 10:34 UTC: npm `latest` was 16.5.1 and `pnpm audit` was clean; the vendor's announcement is dated 2026-12-01). 16.5.1 (published 2026-12-07; docs backports and a Go-module fix, no security content) was adopted on 2026-12-15 once it was 7 days old | The pinned 16.5.1 is likely among the affected versions (the patch is announced for the 16.5.x line; the advisories will give the exact ranges). Nothing is deployed yet, so nothing is exposed | When the patched release is published: read the advisories, then adopt it under the patch SLA (SEC-019): add that exact version to `minimumReleaseAgeExclude` with the reason in the commit message, and remove the exclusion once it is 7 days old |
