# HANDOFF

> Living session log required by the project's commit/handoff protocol. Update at the end of every work session.

**Last updated:** 2026-12-30 · **Branch:** `main` · **Phase:** Slices 0 and 1 are done. **Slice 2 is built, including part 4b, the request form. The part 4b commits are NOT PUSHED** (the GitHub token pasted in that session was rejected), so CI has not run on them.

## Start here (new session)
1. Read `CLAUDE.md`, then this file. Run `git fetch && git status -sb`.
2. **If `origin/main` is still `418e14b`,** the part 4b work is only in the bundle `mane-atelier-slice2-part4b.bundle`, delivered in that chat. Apply it on a clean clone: `git pull --ff-only /path/to/mane-atelier-slice2-part4b.bundle main`. Then push, and read CI (next task).
3. In a chat sandbox, set up the toolchain from "Environment notes". The GitHub token is pasted in a separate message and is never written into the repository, the docs or memory. **Test it first** (`GET /user`): a 401 means it is unusable.

## Current state
- **What works (locally):** a guest requests a time at `/book` (with or without JavaScript), sees `/book/received`, gets the acknowledgement e-mail (Mailpit) and opens `/manage/[token]` from it.
- **Local commits on top of `418e14b`:** `1858526` manage page without JavaScript · `f6d8d56` part 4b, the request form · `7c01a75` tick on a passed field, thank-you line · then the docs commit that carries this file.
- ADR-0001 to 0006, 0011 and 0013 Accepted; ADR-0007 (auth), 0009 (media) and 0012 (hosting) Needs evaluation; 0008 and 0010 Proposed. The `spike/adr-0007-auth` branch is throwaway and never merges.
- **Q-070 (build vs buy) has no formal answer: work proceeds on "build, as documented".**

## Definition of done
| Item | Status |
|---|---|
| Slice 0 and Slice 1 | Done, verified in CI. The Docker steps are still unrun (KI-19) |
| Slice 2 parts 1 to 4a | Done and verified in CI (`21a857c`, `89b3378`, `41b3f6c`, `6040323`, `66c3ab4`) |
| Slice 2 part 4b, request form | Built (`f6d8d56`, `7c01a75`), verified locally only |

**Slice 2 against its definition of done** ("a guest can submit from the browser, TC-BKG-001 passes end to end, the form has component and accessibility tests, and docs, HANDOFF and changelog are updated"):

| Criterion | State |
|---|---|
| A guest can submit from the browser | **Met locally:** real Chromium, phone with and without JavaScript, and desktop |
| TC-BKG-001 passes end to end | **Met locally** (form, stored `REQUESTED`, outbox job, Mailpit, e-mailed link). The new CI `e2e` job has **never run** |
| The form has component and accessibility tests | **Met:** React Testing Library with axe-core; axe-core again in the browser, light and dark |
| Docs, HANDOFF and changelog updated | **Met** |

**Verdict: met locally; Slice 2 stays open until the commits are pushed and all six CI jobs are green.** Outside that definition, two R1 requirements on this form are still unmet and block launch: no privacy notice or consent record (FR-LEG-001, KI-31) and no cancellation policy (FR-BKG-003, Q-022, KI-32).

## Next task
1. **Push the local commits and read CI,** above all the first run of `e2e` (PostgreSQL and Mailpit service containers, Playwright's own Chromium). Then add its check, `End-to-end tests (Playwright, PostgreSQL 18, Mailpit)`, to `.github/rulesets/main.json`, and record the run here.
2. **Then Slice 3** (owner inbox), which waits for the ADR-0007 decision: do not start sign-in before it. When it comes, note that `/admin` sends `no-referrer`, so its forms fail without JavaScript exactly as the manage page did (KI-35).

**Deferred and why:** privacy notice and `consent_record` (business facts and review), reference photos (ADR-0009), bot challenge (no provider), owner alerts (Slice 4), consultation answers (owner's questions), `notification`.

## Waiting on the owner or the developer
1. **Rotate every token pasted into chat,** including the rejected one of the part 4b session.
2. **Confirm the `/manage` referrer policy.** SEC-004 said `no-referrer`; that stopped the page working without JavaScript, so it now sends `strict-origin`, which still never includes the token (KI-35). Say if you want it another way.
3. **Branch protection:** import `.github/rulesets/main.json` (the token has no Administration permission); also turn on secret scanning with push protection and Dependabot alerts.
4. **Q-022, the cancellation policy,** and the business facts and review for the **privacy notice** (KI-31, KI-32).
5. **Q-020, the reply window:** `REPLY_WINDOW_HOURS` is required outside local; 24 locally is a DEV DEFAULT.
6. **KI-27** (the cap message confirms an address has a waiting request) and **KI-28** (a new submission overwrites the stored name and phone).
7. **KI-24** (no `currency` column) and **KI-25** (the availability engine's definitions).
8. **ADR-0007** before Slice 3; **ADR-0010** e-mail provider (KI-30; nodemailer can be reconsidered from 2027-01-03); **ADR-0012** hosting (KI-29: the proxy header; KI-30: the job scheduler).
9. On a machine with Docker: `docker compose up -d`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm dev` (KI-19, KI-20).

## Environment notes for chat-sandbox sessions
Node 22, no Docker, no `psql`, only package-registry hosts (not `nodejs.org`, `binaries.prisma.sh` or Docker Hub). What worked: `npm install --prefix /opt/tc node-linux-x64@26.14.0 corepack@0.36.0 @embedded-postgres/linux-x64@18.7.0-beta.19 --ignore-scripts`, then `node scripts/hydrate-symlinks.js` in the PostgreSQL package, `corepack enable` (pnpm 12.26.0 via `packageManager`), PostgreSQL started as a non-root user (`useradd`, `initdb`, `pg_ctl`). **Background processes die when a command returns**, so wrap PostgreSQL and the tests in one script (create the `atelier` database, set `DATABASE_URL`, run the command, stop the server).
- **`prisma generate` under Turborepo's strict env mode:** put `PRISMA_SCHEMA_ENGINE_BINARY=<an empty executable file>` in the git-ignored **`.env.local`** (the Prisma config loads it). No tracked file changes. Never set it where migrations must run.
- Turborepo's cache can hide problems: use `pnpm exec turbo run lint --force` when in doubt (the cache bug itself is fixed).
- `git stash push --keep-index --include-untracked` silently did nothing here: to test exactly what a commit contains, save `git diff` and the untracked files, `git checkout -- .`, remove the untracked files, run the checks, restore, and compare a fingerprint of the tree.
- The command runner sometimes uses `sh`: `${PIPESTATUS[0]}` then fails with "Bad substitution". Put multi-step work in a script and run it with `bash`.
- `web_fetch` only opens URLs that already appeared in a search result: search for the site once (for DesignMotionHQ, "designmotionhq.com patterns"), fetch the index, then the pages.
- **The clock moves between turns**: check `date -u` before any "7 days old" decision.
- Token handling followed the rules: one private temp file outside the repo and outputs, a per-command `http.extraheader`, output redacted, never written to git config, deleted at the end; nothing secret is in the repo, docs or memory.
- **Reading CI from the sandbox:** `api.github.com` works (runs, jobs, steps, annotations, advisories) with the token as `Authorization: Bearer`; the **log download redirects to hosts the sandbox blocks** (`results-receiver.actions.githubusercontent.com`, `*.blob.core.windows.net`). Creating a ruleset or reading branch protection needs the *Administration* permission.
- **`CI=true` makes pnpm default to a frozen lockfile:** use `pnpm install --no-frozen-lockfile` when changing a pin or an override.
- `node --test <directory>` works on Node 26.14.0 but not on Node 22 (the directory is taken as a file), so `test:tooling` needs the pinned Node.
- PostgreSQL for the integration tests, in one wrapper script: `initdb -U atelier --pwfile` (password `atelier_ci_password`, the CI value), `CREATE DATABASE atelier` through `postgres --single`, `pg_ctl -o '-p 5432 -k /tmp' -w start`, `DATABASE_URL=postgresql://atelier:atelier_ci_password@localhost:5432/atelier`, run the command, `pg_ctl stop`.
- Verify a push with `git ls-remote origin refs/heads/main`, not only the push output.
- **`prisma migrate deploy` does nothing with the empty schema engine** above. For a local database, run each `prisma/migrations/*/migration.sql` in name order with `pg`, then `pnpm db:seed` with `APP_ENV=local`.
- **A real browser:** Playwright's download host is blocked. `npm install --prefix /opt/tc @sparticuz/chromium@158.0.1 playwright-core@1.66.1 --ignore-scripts`, call `executablePath()` once (it unpacks to `/tmp/chromium`), then `E2E_CHROMIUM_PATH=/tmp/chromium pnpm test:e2e`. That is Chromium 158; Playwright 1.66.1 ships 161, which CI uses. Do not use `--dump-dom` to test it (it hangs).
- **DesignMotionHQ:** `web_fetch` needs each URL from a result: search "designmotionhq.com patterns" (extended), fetch the index, then the pages.
Claude Code on a normal machine avoids all of this.
- **Mailpit:** `https://github.com/axllent/mailpit/releases/download/v1.34.1/mailpit-linux-amd64.tar.gz` is reachable; run `mailpit --listen 127.0.0.1:8025 --smtp 127.0.0.1:1025 --disable-version-check` in the same script as the app.
- **End-to-end checks:** build, then in one script start PostgreSQL, Mailpit and `next start` (`APP_ENV=local`, `APP_URL`, `DATABASE_URL`, `CRON_SECRET`), seed through a temporary integration test (delete it afterwards), and drive the pages with a small Python client that posts the form's hidden fields with an `Origin` equal to the `Host`.
- **Scripted edits:** Prettier re-wraps lines, so read the exact text first and assert every replacement matched. Use `.` rather than `source`.

## How to verify
`pnpm install --frozen-lockfile`, then `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm test:tooling && pnpm build && pnpm docs:check`, and with PostgreSQL running and `DATABASE_URL` set `pnpm test:integration`. End to end: after `pnpm build`, with a migrated and seeded development database and Mailpit, `pnpm test:e2e` (see `docs/10-development/environment-setup.md`). To see the pages: seed (`APP_ENV=local`), `pnpm dev`, open `/book`.
To run the e-mail job locally: set `CRON_SECRET`, then `POST /api/jobs/outbox` with `Authorization: Bearer <secret>` and read the mail at `http://localhost:8025`.

## P0 questions blocking design
Q-001, Q-002, Q-003, Q-006, Q-007, Q-070, Q-010, Q-011, Q-012, Q-014, Q-015, Q-020, Q-021, Q-022, Q-025, Q-041, Q-042, Q-052, Q-060.

## Known issues and blockers
`docs/12-maintenance/known-issues.md` (KI-01 to KI-35) and `docs/12-maintenance/technical-debt.md` (up to TD-28). The repository is public and MIT (Q-007); the name's spelling `the-man-atelier` versus "The Mane Atelier" is open (Q-001); the repository uses the **SHA-256 git object format** (quote 7-character short hashes).

## Repository / push status
**Not pushed.** `origin/main` is `418e14b` (checked 2026-12-30; CI run 52418678994 on it passed all five jobs). The part 4b commits are local and in `mane-atelier-slice2-part4b.bundle`. The token pasted for that session answered 401 "Bad credentials" from the start, so no push was attempted. **Do not assume a push happened without checking:** `git fetch && git status -sb`, then compare `git log origin/main -1`.

## History: completed 2026-12-29 to 2026-12-30 (Slice 2 part 4b)
- **The request form** (`f6d8d56`): `(book)/book/page.tsx` renders the service choice (GET) and, for a chosen selection, `components/request-form.tsx` (client, `useActionState`) with `form-fields.tsx`; `lib/request-view.ts` words everything on the server; `lib/request-form.ts` (state and error mapping), `lib/confirmation.ts` (the cookie), `(book)/book/received/page.tsx` with `components/request-received.tsx`. `components/availability-results.tsx` is gone: free times are now the select options.
- **Decisions:** three native `<select>`s (preference order, works without JavaScript) rather than the time chips of the UI guidelines; 28 days of times at once and no range links inside the form, so choosing never loses choices; `noValidate`, so the server reports every field at once; on-blur checks load the shared schema on demand (initial JavaScript 183 KB instead of 213); the Send button prevents `mousedown`, because an on-blur message was moving it from under the tap; the action catches unexpected errors into the form state (the documented exception in `api-conventions.md`).
- **Found and fixed** (`1858526`): the manage page answered 500 without JavaScript (KI-35).
- **Tests:** component and axe (`request-form`, `request-received`), unit (error mapping, cookie, view, form parsing, formats), integration of the action (`submit-action.integration.test.ts`), end to end (`apps/web/e2e/request.e2e.ts`), and a CI `e2e` job. New dev dependencies and their reasons are in the `f6d8d56` message.
- **Design patterns:** all eleven Slice 2 pages read; [A.2](docs/04-design/ui-ux-implementation-playbook.md) records what was applied and what was not.

## Verification performed in the 2026-12-29 to 30 session (local only)
- Node 26.14.0, PostgreSQL 18.7 from binaries. On `7c01a75`: `format:check`, `lint` (forced past the cache, plus the root lint), `typecheck`, `test` (379: web 303, validators 73, database 3), `test:tooling` (10), `test:integration` (314: database 170, web 144), `build` without application environment, `docs:check`: all passed. `pnpm audit`: no known vulnerabilities after adding the dependencies.
- `test:e2e`: 9 passed (3 journeys on 3 projects) in Chromium 158 against the built app and Mailpit 1.34.1.
- Screens checked by eye at phone width, in light and dark for the field states.

## History: completed 2026-12-25 to 2026-12-28
- **CI landed** (`17e0c41`): the bundle fast-forwarded onto `main` (`333ac89`); the first token was rejected for the missing *Workflows* permission and the second pushed it. Run 51731223384 passed all five jobs. **Read through GitHub's API, not the log text** (the sandbox cannot reach the log hosts, KI-18). The one sub-second step that looked suspicious, `pnpm test:tooling`, was re-run on Node 26.14.0: 10 tests in 0.46 s, matching CI. (On Node 22, `node --test tooling/lint-rules/` fails because the directory is taken as a file: the pinned Node is required.)
- **Branch protection: not enabled.** Creating a ruleset returned 403 (no *Administration* permission) and nothing was created. The ruleset is in `.github/rulesets/main.json`; secret scanning with push protection and Dependabot alerts need the same permission.
- **Next.js 16.5.3** (`ab32489`, KI-23): the three pins together. The eight advisories of 2026-12-15 are fixed in 16.5.2; 16.5.3 (published 2026-12-17 05:48 UTC, 7.98 days old when pinned) is the newest release and its notes carry no security content. Run 51732803533 passed.
- **mysql2 override** (`f86f423`, KI-26): `pnpm audit` reported a high advisory (published 2026-12-21) in `mysql2`, reached only through the Prisma CLI, which pins 3.24.4. The project is PostgreSQL only, so there was no exposure; `overrides: mysql2: 3.25.0` fixes it and the audit is clean.
- **Docs:** KI-18 to KI-21 updated, `ci-cd.md` (status and branch protection), and every statement that CI had never run (CLAUDE.md, repository-structure, data-integrity-and-migrations, ADR-0002, changelog).
- **Slice 2, part 1 (the request schema):** migrations `20261225100000_appointment_request` and `20261225100100_appointment_request_checks`: `customer`, `appointment`, `appointment_service`, `appointment_preference`, `manage_token`, `outbox_event`, the `citext` extension and the foreign key `schedule_entry.appointment_id` (ADR-0006). 88 new integration tests (`appointment-request.integration.test.ts`); one Slice 1 web test now creates a real appointment. **Decision recorded (ADR-0010 notes): the outbox payload carries identifiers only and the manage token is minted when the e-mail is sent**, so no table holds a usable credential or a name. The migrations are hand-written (KI-20 applies); **CI's `prisma migrate deploy` and drift-check steps passed on them** (run 51844505458 on `21a857c`, all five jobs; read through the API, not the log text).
- **Slice 2, part 2 (the submission use case, server side):** `submitAppointmentRequest(input, deps)` in the new `booking` module (public API `@/modules/booking`): parse with the shared `appointmentRequestSchema` (`@repo/validators`, with E.164 phone normalisation, India assumed without a country code); replay a repeated idempotency key (only for the same e-mail address, with a fresh manage token while the request is still waiting); look up the services; check every requested time with the availability engine (`slot-unavailable` with the positions, no reason, BR-BKG-012); then one transaction: upsert the customer (its row lock serialises submissions per address), re-check for a duplicate key, enforce the open-request cap, insert the request with service snapshots, preferred times and a hashed token, and queue `ack:<id>` in the outbox. Results: `created`, `replayed`, `invalid`, `services-unavailable`, `slot-unavailable`, `request-limit-reached`, `not-configured`. Also built: pure domain code (the documented status machine, price estimate, public reference `XXXX-XXXX`, 256-bit manage-token encoding, cap and deadline rules), minimal `customers` and `notifications` modules, `scheduling.getBookableStaffId`, `platform.DbClient`. **Decisions:** the reply window is a parameter (Q-020; the Server Action must supply a labelled DEV DEFAULT, TD-25); every timestamp comes from the injected clock; the cap values are the "proposed" BR-BKG-005 ones; the cap refusal is explicit as AC-BKG-04 requires, which enables a mild enumeration (KI-27); a new submission overwrites the stored name and phone (KI-28). 166 new tests (47 validators, 74 unit, 45 integration). **Nothing calls the use case yet.**
- **Slice 2, part 3a (server side of the manage link and abuse limits):** `getManagedAppointment(token, deps)` (one identical `not-found` for a malformed, unknown, expired or revoked token; returns no identifiers or contact details; the first open verifies the contact; **changes state, so call it only from a POST**); `consumeRateLimit` in `platform` (PostgreSQL token bucket, atomic, a refusal spends nothing) with `RATE_LIMIT_RULES` and `rateLimitKey` in `booking` (subjects are hashed); a repeated idempotency key with a different form is now `idempotency-conflict` (422; `appointment.request_hash`); migrations `20261226100000_…` and `…100100_…` (also `rate_limit_bucket`). Tests: 15 unit, 17 database, 39 web integration (51 submit, 18 manage link, 15 rate limit). **No limit is enforced and no page exists yet.**
- **Slice 2, part 3b (Server Actions and the manage page):** `submitRequestAction` (`(book)/book/actions.ts`; no form posts to it until part 4) and `openRequestAction` with `/manage/[token]` (`(book)/manage/[token]/`); `handleSubmitRequest` / `handleOpenManageLink` in `booking` spend the address limit first, then validate, then the contact or link limit, then run the use case, returning codes only; `src/lib/action-result.ts` adds the words; `REPLY_WINDOW_HOURS` (required outside local, else requests are `UNAVAILABLE`); `clientIpFrom` assumes one trusted proxy (KI-29). Verified over HTTP against the built app (GET changes nothing and has the three headers, no-JavaScript POST works, wrong token refused, cross-origin POST rejected).
- **Slice 2, part 4a (acknowledgement e-mail):** `drainOutbox` in `notifications` (claim with `SKIP LOCKED`, back-off 1 to 60 minutes, `FAILED` after 8, stale claims retaken after 10 minutes, a retaken claim cannot be overwritten), the Mailpit HTTP adapter (local only), `createAcknowledgementHandler` (mints a token at send time; skips withdrawn, answered or erased; no guest text in the e-mail), `/api/jobs/outbox` (`CRON_SECRET`, constant-time check), new settings `CRON_SECRET`, `EMAIL_FROM`, `MAILPIT_URL`. Price and time wording moved to shared places. **nodemailer was not added** (no release 7 days old without a high-severity advisory; KI-30). Verified against Mailpit 1.34.1 end to end.

## Completed in the 2026-12-19 session (Slice 1)
**Part A (finish Slice 0): stopped, as instructed.** Fresh clone at `90c7997`; `git push --dry-run` succeeded; the real push of `dcb249f` was **rejected for the Workflows permission** (exact message in KI-18); no retry, no workaround. Fixed what did not need the permission: **Next.js 16.5.1** adopted (newest 16.5.x that was 7 days old; KI-23).
**Part B (Slice 1), in the roadmap's order:**
- **Schema** (`863359b`): `business_profile` (scheduling settings only), `service_category`, `service`, `availability_rule`, `availability_exception`; Prisma-style DDL plus a custom CHECK migration; 47 constraint tests by name; labelled **DEV DEFAULT** seed (`prisma/dev-defaults.ts`, idempotent, keeps local edits, tested). Weekday 0 = Sunday; local times are `time` columns.
- **Domain, application, data** (`791ff97`): the pure availability engine (`modules/scheduling/domain`); `getAvailability` with an injected clock; `catalog-services` (public catalogue, resolving one to three services, booking length = sum of duration plus buffer, rupee formatting from integer paise); `Temporal` confined to `time.ts`; `fast-check` 4.11.0 (dev, reasons in the commit). The property tests compare the engine with an independent minute-by-minute reference model and were **mutation-checked**: eleven injected bugs, each caught by the property tests alone.
- **Tooling** (`be34c51`): lint now enforces domain purity (no packages, frameworks, built-ins, other modules, application or data imports, and no clock or randomness in non-test domain files); the whole typescript-eslint `recommended-type-checked` set is enabled (TD-19 paid off); **Turborepo served stale lint results after root config changed** (a defect found on the way) and the root files are now `globalDependencies`.
- **UI** (`42b32f6`): `/services` and `/book`, Server Components, no JavaScript of our own, address-based (`?service=a&service=b&from=YYYY-MM-DD`). **No Server Action in this slice, deliberately** (nothing is written; the first one arrives with the guest request in Slice 2). The eleven foundations pages of the playbook's Appendix A were read, each checked against its own text; [A.1](docs/04-design/ui-ux-implementation-playbook.md) records what each says and what changed.

## Verification performed in the 2026-12-25 session
- **GitHub Actions:** run 51731223384 (`17e0c41`), run 51732803533 (`ab32489`) and run 51733185636 (`f86f423`): five jobs each, all steps successful, no annotations. Job and step results only; the log text and the test counts were not read.
- **Local (Node 26.14.0, PostgreSQL 18.7 from binaries), on the final state of each commit:** `pnpm install --frozen-lockfile`, `format:check`, `lint` (forced past the cache), `typecheck`, `test` (167 before Slice 2 part 2, 288 after it, 303 after part 3a, 335 after part 3b, 353 after part 4a: web 277, validators 73, database 3), `test:tooling` (10), `test:integration` (91 before Slice 2 part 1, 179 after it, 224 after part 2, 280 after part 3a, 293 after part 3b, 306 after part 4a: database 170, web 136), `build` with a scrubbed environment (reports Next.js 16.5.3), `docs:check` (111 files, 733 IDs, 0 errors) and `pnpm audit` (clean after the mysql2 override). A secret scan of each diff found no token.
- Every later push through `66c3ab4` (run 52232517485) passed all five CI jobs too.

## Verification performed in the 2026-12-19 session (Slice 1; local only)
- `pnpm format:check`, `pnpm lint` (**forced past the cache**), `pnpm typecheck`, `pnpm test` (167: web 138, validators 26, database 3), `pnpm test:tooling` (10), `pnpm test:integration` (91: database 65, web 26), `pnpm build` with no `.env.local` and a scrubbed environment, `pnpm docs:check`: all passed on the final state. The tooling commit was verified **in isolation** (everything else removed from the tree).
- **Run end to end:** built the app, migrated and seeded a fresh PostgreSQL 18.7 database, started the production server and fetched `/`, `/services` and `/book` with valid, empty, invalid and injection-style queries: all answer 200, errors show a message, nothing malformed reaches the database. Both pages are dynamic in the build output.
- **axe-core**, run by hand over seven rendered pages from a scratch directory (not in the repo, not in CI): no violations. It cannot compute colour contrast without a layout engine, so contrast was **computed**: every pair passes in both modes (ranges in the stylesheet header and the design system).
- Mutation checks of the engine tests and of the new lint rules (a database import and `Date.now()` injected into the real engine file are caught). A secret scan of the staged diff and the tree found no token.

## Not verified / not done
- **GitHub Actions log text was never read** (the sandbox cannot reach the log hosts): results, timings and annotations were. If a failure ever needs the log, open the run page on GitHub.
- **`docker compose up`** (KI-19) and the **`prisma db seed` wrapper** (KI-20) have still never run anywhere. `prisma migrate deploy` and `migrate diff` have, in CI.
- **Branch protection, secret scanning with push protection and Dependabot alerts** are not enabled (no *Administration* permission). Import `.github/rulesets/main.json` (Settings, Rules, Rulesets, New ruleset, Import a ruleset); the importer was not tried. Whether Dependabot and code scanning work on a SHA-256 repository is unknown (KI-21).
- The other rows of the playbook's Appendix A (beyond foundations and Slice 2) are unread. No rate limit on the public pages (TD-20); the pages render per request (TD-21).
- **Part 4b:** nothing has run in CI; no WebKit or Firefox run (TD-28); no keyboard-only walk-through (part of TC-PLT-001).

## Files changed in the 2026-12-19 session
Added: `apps/web/src/modules/{scheduling,catalog-services}` (domain, application, data, index), `apps/web/src/{components,lib}`, `apps/web/src/app/(site)/services`, `apps/web/src/i18n/format.ts`, `apps/web/test/integration/availability.integration.test.ts`, `packages/database/prisma/{dev-defaults.ts,migrations/20261215100000_*,migrations/20261215100100_*}`, `packages/database/test/{catalogue-availability,seed}.integration.test.ts`, `packages/validators/src/availability.ts`. Edited: `schema.prisma`, `seed.ts`, `eslint.config.mjs`, `tooling/lint-rules/boundaries.{mjs,test.mjs}`, `turbo.json`, `apps/web/{next.config.ts,tsconfig.json,package.json}`, `apps/web/src/{app,i18n,styles}`, `pnpm-lock.yaml`, and the docs in the changelog's `slice-1` entry. No `apps/admin`, no `packages/{ui,auth,config,types,utils,api}`, no payment code, no `.claude/` folder, `LICENSE` untouched.
