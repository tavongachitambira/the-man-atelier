# Changelog

> **Purpose:** History of notable changes to the documentation (and, later, the product). Format follows *Keep a Changelog*; versions follow SemVer once code exists.
> **Status:** Living document · last updated 2026-12-15
> **Related:** [Documentation guide §4](../00-start-here/documentation-guide.md) · [`HANDOFF.md`](../../HANDOFF.md)

## [slice-1] — in progress (started 2026-12-15)

### Added
- **Catalogue and availability schema**: `business_profile` (scheduling settings only), `service_category`, `service`, `availability_rule`, `availability_exception`; Prisma-style DDL migration plus a custom CHECK migration (price fields match `price_type`, weekday 0 to 6, window and exception time rules, singleton profile). 47 schema tests assert every constraint by name.
- **Labelled DEV DEFAULT seed** (`prisma/dev-defaults.ts`): placeholder staff, settings, two categories, four services (one per price type) and Tuesday-to-Saturday hours with a midday break; every text says "DEV DEFAULT, not a business fact". The seed is idempotent, keeps local edits, and is itself tested against the constraints.
- Data dictionary and schema notes: weekday numbering (0 = Sunday), half-open local-time windows, inclusive validity dates, how exceptions combine, and what the profile settings mean.

### Changed
- **Next.js 16.5.1** (with `@next/env` and `eslint-config-next` 16.5.1) adopted: the newest 16.5.x release that is 7 days old (KI-23). It has no security content; the vendor's scheduled 2026-12-15 security release for the 16.5.x line was not yet published, so KI-23 stays open with the adoption route (SEC-019).

## [slice-0] — 2026-12-12

### Added
- **Slice 0 (walking skeleton):** the monorepo shell (pnpm 12 workspaces and Turborepo with only `apps/web`, `packages/database`, `packages/validators`), a Next.js 16 App Router shell with route groups, `/api/health` and `/api/health/ready`, startup environment validation, baseline security headers; a Prisma 7 schema for `staff` and `schedule_entry`, two migrations (the second is custom SQL with the `btree_gist` exclusion constraint and CHECK constraints of ADR-0006), a DEV DEFAULT seed; integration tests on real PostgreSQL 18.7 (12 simultaneous overlapping inserts leave exactly one, deterministic barrier tests, a negative control that proves the test can fail); ESLint 10 flat config with import-boundary rules and a test that proves they fire; Prettier; `.env.example`; `docker-compose.yml`; supply-chain settings (7-day release delay, install scripts blocked, trust policy, exact pins, committed lockfile).
- A CI workflow (GitHub Actions, actions pinned by SHA) **written but not yet on `main`**: the push was rejected for a missing token permission (KI-18).
- Known issues KI-18–KI-23 and technical debt TD-14–TD-19.

### Changed
- `environment-setup.md` now lists real commands; ADR-0002 and ADR-0006 gained implementation notes and lost the "not created in this phase" wording; ADR-0007 gained the auth spike outcome (status unchanged: Needs evaluation); CI/CD, security overview, backend and frontend architecture, integration testing, data integrity, environment variables and repository structure gained implementation notes; README, start-here, database overview and scope status lines updated.
- Version decisions recorded in the commit message of the code commit: Node 26.14.0 (current LTS), pnpm 12.26.0, TypeScript 6.0.3 (not 7: no JS API for typescript-eslint and `next build`), Next 16.5.0 with React 19.3.1 (the fix for the critical RSC advisory), Prisma 7.10.1, PostgreSQL 18, ESLint 10.

## [docs-0.1.1] — 2026-12-09

### Changed
- **Repository layout restored:** the docs set had been placed inside the Turborepo starter's `apps/docs/` (with `docs/` renamed to `adr/` to avoid `docs/docs`). It is back at the repository root as `docs/`, with `CLAUDE.md`, `HANDOFF.md`, `README.md`, `.gitignore` and `tooling/docs-check` at the root, as `repository-structure.md` specifies. The unused starter scaffold (`apps/web`, `apps/docs`, `packages/*`, its lockfile) was removed.
- **Roadmap:** new section 2.1 *Build sequencing* (vertical slices 0–5, server-side logic first within a slice, public site last), linked from the development workflow.
- **ADRs:** ADR-0001–0006, 0011 and 0013 accepted as written (2026-12-09); ADR-0007, 0009 and 0012 remain *Needs evaluation*; the register was updated.
- **Decisions recorded:** Prettier as the formatter; single-developer practice of committing to `main` at stable checkpoints; DEV DEFAULT rule for seed/config.
- **Wording:** neutral pronouns for the owner (nine occurrences).
- **`CLAUDE.md`:** phase line (implementation started, limited to the slice in progress), DEV DEFAULT exception, ADR status wording.
- Corrected the clone URL in `environment-setup.md`.

### Added
- `docs/04-design/ui-ux-implementation-playbook.md` — the supplied client-side playbook (S41) with an appendix listing the DesignMotionHQ pattern pages supplied for client-side work.

## [docs-0.1.0] — 2026-12-07

### Added
- **Research:** method and limits, market landscape (India context and international observations), competitor and alternatives analysis, customer problem register (P-01–P-16), business problem register (B-01–B-14), opportunity evaluation (O-01–O-22) with AI assessment, bibliography (S01–S46).
- **Product:** vision and positioning evaluation, overview, business model with build-vs-buy, goals and metrics, scope, roadmap (R0–R4), feature catalogue, risk register (RISK-01–18).
- **Requirements:** SRS, functional (FR), non-functional (NFR), business rules (BR), constraints (C) and assumptions (A), acceptance criteria (AC).
- **Users and experience:** personas, roles and permissions, user stories, use cases, journeys, information architecture, navigation.
- **Design:** principles and direction, design system, UI/UX guidelines with an honesty (dark-pattern) checklist, page specifications, accessibility guidelines.
- **Architecture:** system overview, modular-monolith design, diagrams, technology evaluation, frontend/backend/integration architecture, ADR register and ADR-0001–0013.
- **Database:** overview, data model, ERD, logical schema, data dictionary, integrity and migrations.
- **API and integrations:** overview, conventions, operation catalogue, authentication and authorization, payments, notifications, media, third-party register.
- **Security and compliance:** security overview with SEC requirements, threat model, privacy (DPDP), payment security, access control, legal map.
- **Testing, development, operations, maintenance:** strategy, plan, test types, test cases, quality gates (20 checks mapped); repository structure, standards, git workflow with the commit/handoff protocol, environment, workflow; deployment, CI/CD, monitoring, backup, incident response; known issues, technical debt, future improvements.
- Traceability: generated matrix (feature → FR → story → AC → TC) and enforcement of R1 coverage in `tooling/docs-check`.
- Root: `README.md`, `CLAUDE.md`, `HANDOFF.md`, `.gitignore`; `tooling/docs-check` documentation checker (links, anchors, IDs, Mermaid sanity, traceability).

### Notes
- No application code, dependencies, package scaffolding or database files were created (brief §12).
- Only the brief's own constraints are marked **Accepted**; all other decisions are **Proposed** or **Needs evaluation**.
