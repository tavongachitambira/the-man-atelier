# HANDOFF

> Living session log required by the project's commit/handoff protocol. Update at the end of every work session.

**Last updated:** 2026-12-25 · **Branch:** `main` · **Phase:** **Slices 0 and 1 are done; Slice 2 is next and not yet started.** The CI workflow is on `main` and passes ([KI-18](docs/12-maintenance/known-issues.md), resolved 2026-12-25): the first run (`17e0c41`) and the next two pushes (`ab32489`, `f86f423`) passed all five jobs, read through GitHub's API, not the log text. Next.js is 16.5.3 (KI-23) and the `mysql2` advisory is overridden (KI-26); `pnpm audit` is clean. **Branch protection is not enabled:** the token has no *Administration* permission, so the ruleset is in `.github/rulesets/main.json` for you to import ([build sequencing](docs/01-product/roadmap.md)).

## Current state
- **On `main` (pushed; the remote head was verified after each push):** `f86f423` mysql2 override (KI-26) · `ab32489` Next.js 16.5.3 (KI-23) · `17e0c41` the CI workflow, landed 2026-12-25 · `333ac89` the previous handoff · then the Slice 1 commits `fb6dd07`, `863359b`, `791ff97`, `be34c51`, `42b32f6` · plus the docs commit that carries this file.
- The throwaway `spike/adr-0007-auth` branch was **not** fetched and never merges. The bundle and the patch of the CI commit are no longer needed.
- ADR-0001–0006, 0011 and 0013 Accepted; ADR-0007 (auth), 0009, 0012 **Needs evaluation** (0007: decide before Slice 3, nothing of Slice 3 was started); 0008 and 0010 Proposed. **Q-070 (build vs buy) has no formal answer: work proceeds on "build, as documented".** ADR-0011 gained implementation notes (the one date library is the platform's `Temporal`).

## Definition of done
| Item | Status |
|---|---|
| Slice 0: CI green | **Met 2026-12-25.** Run 51731223384 on `17e0c41` passed all five jobs, and `ab32489` (run 51732803533) did too. Read through GitHub's API, not the log text |
| Slice 0: docs-check clean, concurrency test, real commands in environment-setup, HANDOFF and changelog | Met; the Docker steps are still unverified (KI-19) |
| Slice 1: availability-engine tests pass **in CI** | **Met:** the unit and integration jobs passed on `17e0c41` and `ab32489`. The counts come from the local runs of the same commands: 44 example and 9 property tests (TC-BKG-012) for the engine, 24 integration tests on PostgreSQL for TC-BKG-002 and TC-ADM-013 |
| Slice 1: docs-check clean, HANDOFF and changelog updated | Met: 111 files, 733 IDs, 0 errors |

## Completed in the 2026-12-25 session
- **CI landed** (`17e0c41`): the bundle fast-forwarded onto `main` (`333ac89`); the first token was rejected for the missing *Workflows* permission and the second pushed it. Run 51731223384 passed all five jobs. **Read through GitHub's API, not the log text** (the sandbox cannot reach the log hosts, KI-18). The one sub-second step that looked suspicious, `pnpm test:tooling`, was re-run on Node 26.14.0: 10 tests in 0.46 s, matching CI. (On Node 22, `node --test tooling/lint-rules/` fails because the directory is taken as a file: the pinned Node is required.)
- **Branch protection: not enabled.** Creating a ruleset returned 403 (no *Administration* permission) and nothing was created. The ruleset is in `.github/rulesets/main.json`; secret scanning with push protection and Dependabot alerts need the same permission.
- **Next.js 16.5.3** (`ab32489`, KI-23): the three pins together. The eight advisories of 2026-12-15 are fixed in 16.5.2; 16.5.3 (published 2026-12-17 05:48 UTC, 7.98 days old when pinned) is the newest release and its notes carry no security content. Run 51732803533 passed.
- **mysql2 override** (`f86f423`, KI-26): `pnpm audit` reported a high advisory (published 2026-12-21) in `mysql2`, reached only through the Prisma CLI, which pins 3.24.4. The project is PostgreSQL only, so there was no exposure; `overrides: mysql2: 3.25.0` fixes it and the audit is clean.
- **Docs:** KI-18 to KI-21 updated, `ci-cd.md` (status and branch protection), and every statement that CI had never run (CLAUDE.md, repository-structure, data-integrity-and-migrations, ADR-0002, changelog).
- **Slice 2:** not started in this commit.

## Completed in the 2026-12-19 session (Slice 1)
**Part A (finish Slice 0): stopped, as instructed.** Fresh clone at `90c7997`; `git push --dry-run` succeeded; the real push of `dcb249f` was **rejected for the Workflows permission** (exact message in KI-18); no retry, no workaround. Fixed what did not need the permission: **Next.js 16.5.1** adopted (newest 16.5.x that was 7 days old; KI-23).
**Part B (Slice 1), in the roadmap's order:**
- **Schema** (`863359b`): `business_profile` (scheduling settings only), `service_category`, `service`, `availability_rule`, `availability_exception`; Prisma-style DDL plus a custom CHECK migration; 47 constraint tests by name; labelled **DEV DEFAULT** seed (`prisma/dev-defaults.ts`, idempotent, keeps local edits, tested). Weekday 0 = Sunday; local times are `time` columns.
- **Domain, application, data** (`791ff97`): the pure availability engine (`modules/scheduling/domain`); `getAvailability` with an injected clock; `catalog-services` (public catalogue, resolving one to three services, booking length = sum of duration plus buffer, rupee formatting from integer paise); `Temporal` confined to `time.ts`; `fast-check` 4.11.0 (dev, reasons in the commit). The property tests compare the engine with an independent minute-by-minute reference model and were **mutation-checked**: eleven injected bugs, each caught by the property tests alone.
- **Tooling** (`be34c51`): lint now enforces domain purity (no packages, frameworks, built-ins, other modules, application or data imports, and no clock or randomness in non-test domain files); the whole typescript-eslint `recommended-type-checked` set is enabled (TD-19 paid off); **Turborepo served stale lint results after root config changed** (a defect found on the way) and the root files are now `globalDependencies`.
- **UI** (`42b32f6`): `/services` and `/book`, Server Components, no JavaScript of our own, address-based (`?service=a&service=b&from=YYYY-MM-DD`). **No Server Action in this slice, deliberately** (nothing is written; the first one arrives with the guest request in Slice 2). The eleven foundations pages of the playbook's Appendix A were read, each checked against its own text; [A.1](docs/04-design/ui-ux-implementation-playbook.md) records what each says and what changed.

## Verification performed in the 2026-12-25 session
- **GitHub Actions:** run 51731223384 (`17e0c41`), run 51732803533 (`ab32489`) and run 51733185636 (`f86f423`): five jobs each, all steps successful, no annotations. Job and step results only; the log text and the test counts were not read.
- **Local (Node 26.14.0, PostgreSQL 18.7 from binaries), on the final state of each commit:** `pnpm install --frozen-lockfile`, `format:check`, `lint` (forced past the cache), `typecheck`, `test` (167: web 138, validators 26, database 3), `test:tooling` (10), `test:integration` (91: database 65, web 26), `build` with a scrubbed environment (reports Next.js 16.5.3), `docs:check` (111 files, 733 IDs, 0 errors) and `pnpm audit` (clean after the mysql2 override). A secret scan of each diff found no token.

## Verification performed in the 2026-12-19 session (Slice 1; local only)
- `pnpm format:check`, `pnpm lint` (**forced past the cache**), `pnpm typecheck`, `pnpm test` (167: web 138, validators 26, database 3), `pnpm test:tooling` (10), `pnpm test:integration` (91: database 65, web 26), `pnpm build` with no `.env.local` and a scrubbed environment, `pnpm docs:check`: all passed on the final state. The tooling commit was verified **in isolation** (everything else removed from the tree).
- **Run end to end:** built the app, migrated and seeded a fresh PostgreSQL 18.7 database, started the production server and fetched `/`, `/services` and `/book` with valid, empty, invalid and injection-style queries: all answer 200, errors show a message, nothing malformed reaches the database. Both pages are dynamic in the build output.
- **axe-core**, run by hand over seven rendered pages from a scratch directory (not in the repo, not in CI): no violations. It cannot compute colour contrast without a layout engine, so contrast was **computed**: every pair passes in both modes (ranges in the stylesheet header and the design system).
- Mutation checks of the engine tests and of the new lint rules (a database import and `Date.now()` injected into the real engine file are caught). A secret scan of the staged diff and the tree found no token.

## Not verified / not done
- **GitHub Actions log text was never read** (the sandbox cannot reach the log hosts): results, timings and annotations were. If a failure ever needs the log, open the run page on GitHub.
- **`docker compose up`** (KI-19) and the **`prisma db seed` wrapper** (KI-20) have still never run anywhere. `prisma migrate deploy` and `migrate diff` have, in CI.
- **Branch protection, secret scanning with push protection and Dependabot alerts** are not enabled (no *Administration* permission). Import `.github/rulesets/main.json` (Settings, Rules, Rulesets, New ruleset, Import a ruleset); the importer was not tried. Whether Dependabot and code scanning work on a SHA-256 repository is unknown (KI-21).
- The other rows of the playbook's Appendix A are unread. No component or accessibility test runs in CI (TD-22); no rate limit on the public pages (TD-20); the pages render per request (TD-21).

## Decisions and questions for you
1. **Rotate the tokens** pasted into chat sessions (two in this session; the second has Contents and Workflows but not Administration). A token with *Administration: Read and write* is broad: importing the ruleset by hand is the lower-risk way.
2. **KI-24:** ADR-0011 mentions a `currency` column; catalogue prices have none (INR only in R1). Confirm, or ask for the column.
3. **KI-25:** the engine's definitions (horizon = today plus N days; the buffer must fit before a window closes; grid from local midnight; closures beat extra hours; the cap counts appointments by local start date) are ours, pending the owner. Written up under BR-BKG-003.
4. **The first Server Action arrives with Slice 2.** Slice 1 had none, a deviation from the order in your kickoff, explained in the 2026-12-19 session.
5. **ADR-0007** (auth) still needs your decision before Slice 3.

## Remaining / next recommended tasks (in order)
1. **Enable branch protection** by importing `.github/rulesets/main.json`, turn on secret scanning with push protection and Dependabot alerts, then rotate the tokens.
2. On a machine with Docker and network: `docker compose up -d`, `pnpm db:migrate`, `pnpm --filter @repo/database db:diff`, `pnpm db:seed`, `pnpm dev`; open `/services` and `/book`.
3. **Slice 2, guest request, status/manage link, acknowledgement email:** not started. The first Server Action (authorise, validate, rate-limit; TD-20), the `appointment` table and the foreign key from `schedule_entry.appointment_id` (ADR-0006), component and accessibility tests with the first form (TD-22). Re-read the availability list as the slot picker.
4. Decide ADR-0007; then Slice 3 (owner inbox) per the sequencing. In parallel the non-code work: owner conversation on `docs/00-start-here/open-questions.md` (Q-010, Q-011, Q-012, Q-015, Q-025 turn the DEV DEFAULTS into facts), Q-070, professional review, content plan, hosting spike (ADR-0012), media spike (ADR-0009).

## Files changed in the 2026-12-25 session
Added: `.github/{workflows/ci.yml,actions/setup/action.yml,rulesets/main.json}`. Edited: `package.json`, `apps/web/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `CLAUDE.md`, and the docs: known-issues, changelog, ci-cd, security-overview, repository-structure, data-integrity-and-migrations, ADR-0002.

## Files changed in the 2026-12-19 session
Added: `apps/web/src/modules/{scheduling,catalog-services}` (domain, application, data, index), `apps/web/src/{components,lib}`, `apps/web/src/app/(site)/services`, `apps/web/src/i18n/format.ts`, `apps/web/test/integration/availability.integration.test.ts`, `packages/database/prisma/{dev-defaults.ts,migrations/20261215100000_*,migrations/20261215100100_*}`, `packages/database/test/{catalogue-availability,seed}.integration.test.ts`, `packages/validators/src/availability.ts`. Edited: `schema.prisma`, `seed.ts`, `eslint.config.mjs`, `tooling/lint-rules/boundaries.{mjs,test.mjs}`, `turbo.json`, `apps/web/{next.config.ts,tsconfig.json,package.json}`, `apps/web/src/{app,i18n,styles}`, `pnpm-lock.yaml`, and the docs in the changelog's `slice-1` entry. No `apps/admin`, no `packages/{ui,auth,config,types,utils,api}`, no payment code, no `.claude/` folder, `LICENSE` untouched.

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
Claude Code on a normal machine avoids all of this.

## Known issues and blockers
`docs/12-maintenance/known-issues.md` (KI-01 … KI-26; Slice 0's are KI-18 to KI-23, of which KI-18 and KI-23 are resolved and KI-19 to KI-21 largely so; Slice 1's are KI-24 and KI-25; KI-26 is the mysql2 override) and `docs/12-maintenance/technical-debt.md` (TD-14 to TD-24: TD-19 paid off, TD-15 partly, TD-20 to TD-24 new). Also: the repository is public and MIT (Q-007); name spelling `the-man-atelier` versus "The Mane Atelier" (Q-001); the repository uses the **SHA-256 git object format** (quote 7-character short hashes; Git 2.43 works for clone, fetch and push, KI-21).

## How to verify
`pnpm install --frozen-lockfile`, then `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm test:tooling && pnpm build && pnpm docs:check`, and with PostgreSQL running and `DATABASE_URL` set `pnpm test:integration` (see `docs/10-development/environment-setup.md`). To see the pages: seed (`APP_ENV=local`), `pnpm dev`, open `/services` and `/book?service=dev-default-service-1`.

## P0 questions blocking design
Q-001, Q-002, Q-003, Q-006, Q-007, Q-070, Q-010, Q-011, Q-012, Q-014, Q-015, Q-020, Q-021, Q-022, Q-025, Q-041, Q-042, Q-052, Q-060.

## Repository / push status
Three commits were pushed on 2026-12-25 (`17e0c41` CI, `ab32489` Next.js 16.5.3, `f86f423` mysql2 override) and the remote head matched the local head after each (`git ls-remote origin refs/heads/main`). The docs commit that carries this file follows them. **Do not assume a push happened without checking:** `git fetch && git status -sb`, then compare `git log origin/main -1`.
