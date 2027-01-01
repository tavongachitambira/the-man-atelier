# Changelog

> **Purpose:** History of notable changes to the documentation (and, later, the product). Format follows *Keep a Changelog*; versions follow SemVer once code exists.
> **Status:** Living document · last updated 2026-12-31
> **Related:** [Documentation guide §4](../00-start-here/documentation-guide.md) · [`HANDOFF.md`](../../HANDOFF.md)

## [slice-2] — done, verified in CI (2026-12-25 to 2026-12-31)

### Added
- **Part 1, the request schema.** Tables `customer`, `appointment`, `appointment_service`, `appointment_preference`, `manage_token` and `outbox_event`, the enums `appointment_status` and `outbox_event_status`, the `citext` extension, and the foreign key from `schedule_entry.appointment_id` (ADR-0006). Prisma-style migration plus a CHECK migration; 88 new integration tests; CI passed on it (run 51844505458), including `prisma migrate deploy` and the drift check. See the implementation notes in `database-schema.md`, ADR-0006 and ADR-0010 (the outbox carries identifiers only; the manage token is minted when the e-mail is sent).
- **Part 2, the submission use case (server side, no UI yet).** `submitAppointmentRequest` in the new `booking` module: validates the form, re-checks that every requested time is still offered (the availability engine itself, BR-BKG-003), finds or creates the customer, enforces the open-request cap, and stores the request with its service snapshots, preferred times and a hashed manage token plus the acknowledgement outbox row in one transaction. A repeated form returns the first request (idempotency key), simultaneous copies and the cap are serialised by the customer row lock, a taken public reference is redrawn, and no table ever holds a raw token. Pure domain code: the documented status machine, the price estimate, the public reference, the token encoding, the cap and deadline rules. Also: the shared request schema and phone normalisation in `@repo/validators`, minimal `customers` and `notifications` modules, `getBookableStaffId` in `scheduling`, and a `DbClient` type in `platform` that accepts a transaction. 47 validator, 74 unit and 45 integration tests. KI-27, KI-28 and TD-25 record the trade-offs. CI passed on it (run 51920367880).
- **Part 3a, the manage link, rate limiting and idempotency conflicts (server side).** `getManagedAppointment(token)` (uniform `not-found` for any bad token, the first open verifies the contact); `consumeRateLimit`, a PostgreSQL token bucket, with the booking limits in `RATE_LIMIT_RULES`; a repeated idempotency key with a different form is now `idempotency-conflict` (stored as `appointment.request_hash`), as the API conventions require. New `rate_limit_bucket` table. 15 unit, 17 database and 39 web integration tests. No Server Action or page yet, so no limit is enforced yet. CI passed on it (run 52030638103), drift check included.
- **Part 3b, Server Actions and the manage page.** `submitRequestAction` and `openRequestAction` return the typed result of `api-conventions.md` and enforce the rate limits; `/manage/[token]` shows the same page for any token and looks the request up only on the button's POST (works without JavaScript). New setting `REPLY_WINDOW_HOURS` (required outside local). Checked over HTTP against the built app: GET changes nothing and carries `no-referrer`, `noindex` and `no-store`; POST shows the request and verifies the contact; a wrong token gets the one refusal; a cross-origin POST is rejected. CI passed on it (run 52097585716).
- **Part 4a, the acknowledgement e-mail.** The `outbox-drain` job (`/api/jobs/outbox`, authenticated by `CRON_SECRET`) with claiming under `SKIP LOCKED`, back-off and `FAILED` after eight attempts; the e-mail (reply deadline, summary, manage link; no tracking, no guest text) with a plain-text alternative; a token minted at send time; a Mailpit HTTP adapter for local development (no new dependency; nodemailer had no safe release old enough). Checked end to end against Mailpit 1.34.1: the job refused a call without the secret, sent one message, and the link in it opened the request. KI-30 and TD-27 record what production still needs. CI passed on it (run 52232517485).

- **Part 4b, the request form** (2026-12-30). `/book` is the form: services, a first choice and two alternatives, contact details, and the estimate, time needed, reply window and cancellation position before "Send my request"; `/book/received` confirms it (its own address, safe to refresh, fed by a 30-minute `httpOnly` cookie). Errors keep what was typed, sit beside their fields and in a focused summary, and a time that has just gone is named with nearby ones; works without JavaScript. On leaving a field it is checked with the shared schema, loaded only then. Component and axe tests (React Testing Library), integration tests of the action, and Playwright end-to-end tests of TC-BKG-001 (with Mailpit), UC-01 A1 and error handling on a phone with and without JavaScript and on desktop, in a new CI job. New dev dependencies are in the commit message. TD-22 paid off; KI-31 to KI-34 and TD-28 record what is still open. All six CI jobs passed on `cee0b9e` (run 52962901422), so Slice 2 meets its definition of done.

### Fixed
- **`pnpm db:seed` on a fresh clone** (and in the new CI job): the Prisma client had not been generated yet; the script now generates it first.
- **The overlap burst test** could fail when PostgreSQL refused a loser with a deadlock instead of an exclusion violation; it accepts either and still requires one winner (KI-36).
- **The manage page without JavaScript** (part 3b): `Referrer-Policy: no-referrer` made browsers post its form with `Origin: null`, which the Server Action check refused with a 500. `/manage` now sends `strict-origin`, which still never includes the token (KI-35).

### Changed
- `/book` no longer lists free times: they are the choices in the form, four weeks at a time, without the previous and next range links. The navigation says "Request a time".
- The capped-day availability test creates a real appointment (the foreign key refuses an invented id), and the suite reset deletes appointments and customers.

## [ci-landed] — 2026-12-25

### Added
- **CI on `main`** (`17e0c41`): the GitHub Actions workflow and the composite setup action. The first run (2026-12-25) passed all five jobs: docs check; format, lint and typecheck with the import-boundary test; unit tests; integration tests on a PostgreSQL 18 service container (migrations through `prisma migrate deploy`, the drift check, then the tests); and the production build with no application environment. Read through GitHub's API, not the log text.
- A ruleset for `main`, ready to import (`.github/rulesets/main.json`): no deletion, no force push, the five checks required, repository-admin bypass. **Not enabled:** the authoring token has no *Administration* permission.

### Changed
- KI-18 and KI-23 resolved; KI-20 and KI-21 confirmed by the first run; KI-19 narrowed to `docker-compose.yml` itself. Slice 0's and Slice 1's definitions of done are met.

### Security
- **Next.js 16.5.3** (with `@next/env` and `eslint-config-next` 16.5.3) replaces 16.5.1, which was in the range of the vendor's 2026-12-15 security release (eight advisories, fixed in 16.5.2). 16.5.3 is the newest release and 7.98 days old when pinned; its release notes carry no security content (KI-23, resolved).
- **mysql2 3.25.0** override for GHSA-f763-mv98-7rv9 (high; reached only through the Prisma CLI, which pins 3.24.4; this project uses PostgreSQL only, so there was no exposure). `pnpm audit` is clean again (KI-26).

## [slice-1] — built and verified locally, first seen in CI on 2026-12-25 (2026-12-15 to 2026-12-19)

### Added
- **Catalogue and availability schema**: `business_profile` (scheduling settings only), `service_category`, `service`, `availability_rule`, `availability_exception`; Prisma-style DDL migration plus a custom CHECK migration (price fields match `price_type`, weekday 0 to 6, window and exception time rules, singleton profile). 47 schema tests assert every constraint by name.
- **Labelled DEV DEFAULT seed** (`prisma/dev-defaults.ts`): placeholder staff, settings, two categories, four services (one per price type) and Tuesday-to-Saturday hours with a midday break; every text says "DEV DEFAULT, not a business fact". The seed is idempotent, keeps local edits, and is itself tested against the constraints.
- **Availability engine** (`scheduling/domain`): a pure function of plain data (no database, no clock, no framework). It offers a start only if it is within the horizon and notice, on the slot grid, wholly inside one working window with its buffer, clear of every active entry (half-open ranges) and under the daily cap. 44 example tests plus 9 property tests (TC-BKG-012) checked against an independent minute-by-minute reference model and mutation-checked with eleven injected bugs. Clock changes are handled and tested with `America/New_York`. Definitions are in business rules, under BR-BKG-003.
- **Catalogue and booking length** (`catalog-services`): public catalogue (visible categories and services in display order), resolving a customer's selection to one to three bookable services, booking length = sum of duration plus buffer per service (BR-BKG-011, TC-BKG-015), prices formatted from integer paise (`en-IN`).
- **Availability use case** (`getAvailability`): selection, settings and calendar in, offered starts out, grouped by local date with previous and next range links; an injected clock; refuses an invalid selection and offers nothing (never guesses) when the business is not configured. 24 integration tests on PostgreSQL 18.7 for TC-BKG-002 and TC-ADM-013.
- Shared request schemas for the availability query in `@repo/validators`.
- **Two read-only pages** (thin and unbranded): `/services` lists the catalogue by category with price (fixed, from, range or on consultation), time and what moves the price; `/book` is a GET form that picks one to three services and an optional start date, then lists the offered start times grouped by date, two weeks at a time, in the business time zone, labelled "Available to request" with a plain statement that nothing is confirmed until the stylist approves. Server Components over the module APIs, no Server Action (nothing is written), no JavaScript of our own, address-based so results can be bookmarked. The query is parsed with a strict schema; malformed input is refused without touching the database. Site navigation on every page.
- Display formatting (`en-IN`: durations, dates, wall-clock times, zone name) built from `Intl` parts so an ICU change cannot alter the wording.
- **Verification by running it**: the production build marks both pages dynamic (no database access at build time); a fresh PostgreSQL 18.7 database was migrated and seeded, the production server started, and every page fetched over HTTP: all return 200, bad input shows a message, injection-style input is refused by the parser. axe-core, run by hand over seven rendered pages (not part of CI, TD-22): no violations; colour contrast was computed separately (needs a layout engine).
- Foundation styles: semantic tokens named as in the design system, a dark colour set, a spacing scale with the proximity rule, a radius scale, and a focus ring on form controls and checkbox rows. The eleven foundations pages from the playbook's Appendix A were read; [A.1](../04-design/ui-ux-implementation-playbook.md#a1-foundations-pages-read-for-slice-1-december-2026) records what each says and what changed (two rules, three values, one deferral).
- **`fast-check` 4.11.0** as a dev dependency of the web app, for the property tests (the choice documented in the unit-testing guide). Exact pin; published 2026-11-21 (23 days old); MIT; SLSA provenance; no install scripts; its release notes list no security content.
- Data dictionary and schema notes: weekday numbering (0 = Sunday), half-open local-time windows, inclusive validity dates, how exceptions combine, and what the profile settings mean.

### Fixed
- **Turborepo served stale lint and typecheck results after root configuration changed.** The tasks declared no inputs outside each package, so editing `eslint.config.mjs`, the lint rules, `tsconfig.base.json` or `.node-version` left cached results in place (found when the stricter rule set showed a clean lint that a fresh run did not give). These files are now global inputs in `turbo.json`; verified that editing the config or the rules re-runs the tasks and editing a rules test does not. CI always starts with an empty cache, so it was never affected.
- `next.config.ts`: `headers` is now a plain function returning a promise instead of an `async` function with nothing to await (flagged by the type-checked rules).

### Changed
- **Domain purity is now enforced by lint** (TD-15, partly): code in `modules/*/domain` may import no monorepo package, framework, Node built-in, other module or application/data code, and its non-test files may not read a clock or randomness (`Date.now()`, `new Date()`, `Math.random()`, `performance.now()`, `Temporal.Now`). The existing boundary probes also confirmed that deep imports, reverse module dependencies and UI access to the database are caught. Three new tooling tests.
- **The whole typescript-eslint `recommended-type-checked` rule set is enabled** (TD-19 paid off). A trial found 16 findings, all untyped `pg` rows in database tests, now typed; no source file had one.
- **ADR-0011** records the one date library: the platform's own `Temporal` (Node 26 and TypeScript 6.0.3 support it; no dependency), confined to `scheduling/domain/time.ts`; the technology-stack row is updated.
- **Next.js 16.5.1** (with `@next/env` and `eslint-config-next` 16.5.1) adopted: the newest 16.5.x release that is 7 days old (KI-23). It has no security content; the vendor's scheduled 2026-12-15 security release for the 16.5.x line was not yet published, so KI-23 stays open with the adoption route (SEC-019).

## [slice-0] — 2026-12-12

### Added
- **Slice 0 (walking skeleton):** the monorepo shell (pnpm 12 workspaces and Turborepo with only `apps/web`, `packages/database`, `packages/validators`), a Next.js 16 App Router shell with route groups, `/api/health` and `/api/health/ready`, startup environment validation, baseline security headers; a Prisma 7 schema for `staff` and `schedule_entry`, two migrations (the second is custom SQL with the `btree_gist` exclusion constraint and CHECK constraints of ADR-0006), a DEV DEFAULT seed; integration tests on real PostgreSQL 18.7 (12 simultaneous overlapping inserts leave exactly one, deterministic barrier tests, a negative control that proves the test can fail); ESLint 10 flat config with import-boundary rules and a test that proves they fire; Prettier; `.env.example`; `docker-compose.yml`; supply-chain settings (7-day release delay, install scripts blocked, trust policy, exact pins, committed lockfile).
- A CI workflow (GitHub Actions, actions pinned by SHA) **written but not yet on `main`**: the push was rejected for a missing token permission (KI-18); it landed on 2026-12-25 (see `[ci-landed]`).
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
