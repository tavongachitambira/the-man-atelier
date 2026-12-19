# HANDOFF

> Living session log required by the project's commit/handoff protocol. Update at the end of every work session.

**Last updated:** 2026-12-19 · **Branch:** `main` · **Phase:** **Slice 0 is still not finished and Slice 1 is built but not seen in CI.** The CI workflow is **not on `main`**: GitHub rejected it a third time because the token lacks the *Workflows* permission ([KI-18](docs/12-maintenance/known-issues.md)). Everything below was verified locally on Node 26.14.0 and PostgreSQL 18.7, never on GitHub Actions. Next: fix the token, land the CI commit, read the first run, then Slice 2 ([build sequencing](docs/01-product/roadmap.md)).

## Current state
- **On `main` (pushed, remote head verified after each push):** `fb6dd07` Next.js 16.5.1 (KI-23) · `863359b` catalogue and availability schema · `791ff97` availability engine, catalogue use cases, booking length · `be34c51` lint: domain purity, type-checked rules, Turborepo cache fix · `42b32f6` services and availability pages · plus the commit that adds this file. The session started at `90c7997`.
- **Not on `main`:** the CI commit `dcb249f` (`.github/workflows/ci.yml` and `.github/actions/setup/action.yml`), still only in your `slice0-unpushed.bundle` / `ci-workflow.patch`. Because it adds only two new files it applies cleanly on top of the current `main` (`git am ci-workflow.patch`); a bundle rebuilt on the new `main` is attached to this session's report. The throwaway `spike/adr-0007-auth` branch was **not** fetched and never merges.
- ADR-0001–0006, 0011 and 0013 Accepted; ADR-0007 (auth), 0009, 0012 **Needs evaluation** (0007: decide before Slice 3, nothing of Slice 3 was started); 0008 and 0010 Proposed. **Q-070 (build vs buy) has no formal answer: work proceeds on "build, as documented".** ADR-0011 gained implementation notes (the one date library is the platform's `Temporal`).

## Definition of done
| Item | Status |
|---|---|
| Slice 0: CI green | **Not met.** The workflow has never run on GitHub (KI-18). Slice 0 was checked locally only |
| Slice 0: docs-check clean, concurrency test, real commands in environment-setup, HANDOFF and changelog | Met, as before; Docker steps still unverified (KI-19) |
| Slice 1: availability-engine tests pass **in CI** | **Not met**, because CI is not on `main`. They pass locally: 44 example and 9 property tests (TC-BKG-012) for the engine, 24 integration tests on PostgreSQL for TC-BKG-002 and TC-ADM-013 |
| Slice 1: docs-check clean, HANDOFF and changelog updated | Met: 111 files, 732 IDs, 0 errors |

## Completed this session
**Part A (finish Slice 0): stopped, as instructed.** Fresh clone at `90c7997`; `git push --dry-run` succeeded; the real push of `dcb249f` was **rejected for the Workflows permission** (exact message in KI-18); no retry, no workaround. Fixed what did not need the permission: **Next.js 16.5.1** adopted (newest 16.5.x that was 7 days old; KI-23).
**Part B (Slice 1), in the roadmap's order:**
- **Schema** (`863359b`): `business_profile` (scheduling settings only), `service_category`, `service`, `availability_rule`, `availability_exception`; Prisma-style DDL plus a custom CHECK migration; 47 constraint tests by name; labelled **DEV DEFAULT** seed (`prisma/dev-defaults.ts`, idempotent, keeps local edits, tested). Weekday 0 = Sunday; local times are `time` columns.
- **Domain, application, data** (`791ff97`): the pure availability engine (`modules/scheduling/domain`); `getAvailability` with an injected clock; `catalog-services` (public catalogue, resolving one to three services, booking length = sum of duration plus buffer, rupee formatting from integer paise); `Temporal` confined to `time.ts`; `fast-check` 4.11.0 (dev, reasons in the commit). The property tests compare the engine with an independent minute-by-minute reference model and were **mutation-checked**: eleven injected bugs, each caught by the property tests alone.
- **Tooling** (`be34c51`): lint now enforces domain purity (no packages, frameworks, built-ins, other modules, application or data imports, and no clock or randomness in non-test domain files); the whole typescript-eslint `recommended-type-checked` set is enabled (TD-19 paid off); **Turborepo served stale lint results after root config changed** (a defect found on the way) and the root files are now `globalDependencies`.
- **UI** (`42b32f6`): `/services` and `/book`, Server Components, no JavaScript of our own, address-based (`?service=a&service=b&from=YYYY-MM-DD`). **No Server Action in this slice, deliberately** (nothing is written; the first one arrives with the guest request in Slice 2). The eleven foundations pages of the playbook's Appendix A were read, each checked against its own text; [A.1](docs/04-design/ui-ux-implementation-playbook.md) records what each says and what changed.

## Verification performed (Node 26.14.0, PostgreSQL 18.7 from binaries; never GitHub Actions)
- `pnpm format:check`, `pnpm lint` (**forced past the cache**), `pnpm typecheck`, `pnpm test` (167: web 138, validators 26, database 3), `pnpm test:tooling` (10), `pnpm test:integration` (91: database 65, web 26), `pnpm build` with no `.env.local` and a scrubbed environment, `pnpm docs:check`: all passed on the final state. The tooling commit was verified **in isolation** (everything else removed from the tree).
- **Run end to end:** built the app, migrated and seeded a fresh PostgreSQL 18.7 database, started the production server and fetched `/`, `/services` and `/book` with valid, empty, invalid and injection-style queries: all answer 200, errors show a message, nothing malformed reaches the database. Both pages are dynamic in the build output.
- **axe-core**, run by hand over seven rendered pages from a scratch directory (not in the repo, not in CI): no violations. It cannot compute colour contrast without a layout engine, so contrast was **computed**: every pair passes in both modes (ranges in the stylesheet header and the design system).
- Mutation checks of the engine tests and of the new lint rules (a database import and `Date.now()` injected into the real engine file are caught). A secret scan of the staged diff and the tree found no token.

## Not verified / not done
- **Nothing has run on GitHub Actions** (KI-18). Still unknown there: checkout of a SHA-256 repository, `setup-node` with Node 26.14.0, Corepack on Node 26, the `postgres:18` service, `prisma migrate diff --exit-code`, and the seed test, which spawns `node --import tsx`.
- **`docker compose up`, `prisma migrate deploy`, `migrate diff`, `db:seed` via Prisma** (KI-19, KI-20): no Docker and no engine host in the sandbox, and Prisma 7.10.1 cannot use its bundled WebAssembly engine offline. **Both Slice 1 migrations were written by hand** in Prisma's style; the first CI run (or `pnpm --filter @repo/database db:diff` on a normal machine) is the real check. Where to look first is in KI-20.
- **Next.js:** 16.5.1 is in the range of the 15 December security release (eight advisories fixed in 16.5.2). None of their conditions is met by this code and nothing is deployed, but adopt a patched release before Slice 2 adds the first Server Action: 16.5.2 is 7 days old on **2026-12-22 (from 18:55 UTC)**, 16.5.3 on **2026-12-24 (from 05:48 UTC)**. `pnpm audit` is clean only because its database lags (KI-23).
- The other rows of the playbook's Appendix A are unread. No component or accessibility test runs in CI (TD-22); no rate limit on the public pages (TD-20); the pages render per request (TD-21).
- Branch protection is a repository setting; the advice is in `docs/11-deployment-and-operations/ci-cd.md` section 6 (do it after the first green run).

## Decisions and questions for you
1. **Token:** give it the repository permission *Workflows: Read and write* (Contents stays read and write), or push the CI commit with your own credentials. **The token pasted in this session is now in a chat transcript: rotate it** once the CI commit is in.
2. **KI-24:** ADR-0011 mentions a `currency` column; catalogue prices have none (INR only in R1). Confirm, or ask for the column.
3. **KI-25:** the engine's definitions (horizon = today plus N days; the buffer must fit before a window closes; grid from local midnight; closures beat extra hours; the cap counts appointments by local start date) are ours, pending the owner. Written up under BR-BKG-003.
4. **No Server Action in Slice 1:** a deviation from the order in your kickoff, with the reason above; say if you want one anyway.
5. **ADR-0007** (auth) still needs your decision before Slice 3.

## Remaining / next recommended tasks (in order)
1. **Finish Slice 0:** fix the token, `git am ci-workflow.patch` (or fast-forward from the attached bundle), push, read the first run end to end (job names in ci-cd.md §6), fix what it shows (two honest attempts), update KI-18 to KI-21, then enable branch protection. Only then say "CI green".
2. On a machine with Docker and network: `docker compose up -d`, `pnpm db:migrate`, `pnpm --filter @repo/database db:diff`, `pnpm db:seed`, `pnpm dev`; open `/services` and `/book`.
3. Adopt a patched Next.js once it is 7 days old (dates above), reading the advisories first.
4. **Slice 2, guest request, status/manage link, acknowledgement email:** the first Server Action (authorise, validate, rate-limit; TD-20), the `appointment` table and the foreign key from `schedule_entry.appointment_id` (ADR-0006), component and accessibility tests with the first form (TD-22). Re-read the availability list as the slot picker.
5. Decide ADR-0007; then Slice 3 (owner inbox) per the sequencing. In parallel the non-code work: owner conversation on `docs/00-start-here/open-questions.md` (Q-010, Q-011, Q-012, Q-015, Q-025 turn the DEV DEFAULTS into facts), Q-070, professional review, content plan, hosting spike (ADR-0012), media spike (ADR-0009).

## Files changed this session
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
Claude Code on a normal machine avoids all of this.

## Known issues and blockers
`docs/12-maintenance/known-issues.md` (KI-01 … KI-25; Slice 0's are KI-18 to KI-23, Slice 1's KI-24 and KI-25) and `docs/12-maintenance/technical-debt.md` (TD-14 to TD-24: TD-19 paid off, TD-15 partly, TD-20 to TD-24 new). Also: the repository is public and MIT (Q-007); name spelling `the-man-atelier` versus "The Mane Atelier" (Q-001); the repository uses the **SHA-256 git object format** (quote 7-character short hashes; Git 2.43 works for clone, fetch and push, KI-21).

## How to verify
`pnpm install --frozen-lockfile`, then `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm test:tooling && pnpm build && pnpm docs:check`, and with PostgreSQL running and `DATABASE_URL` set `pnpm test:integration` (see `docs/10-development/environment-setup.md`). To see the pages: seed (`APP_ENV=local`), `pnpm dev`, open `/services` and `/book?service=dev-default-service-1`.

## P0 questions blocking design
Q-001, Q-002, Q-003, Q-006, Q-007, Q-070, Q-010, Q-011, Q-012, Q-014, Q-015, Q-020, Q-021, Q-022, Q-025, Q-041, Q-042, Q-052, Q-060.

## Repository / push status
Five commits were pushed this session (`fb6dd07`, `863359b`, `791ff97`, `be34c51`, `42b32f6`) and the remote head matched the local head after each. The one rejected push is the workflow file (third time). Verify with `git fetch && git status -sb` and compare `git log origin/main -1`; **do not assume a push happened without checking.** To land the CI commit after fixing the token: `git am ci-workflow.patch && git push origin main` (or fetch the attached bundle: `git fetch ci-workflow-on-main.bundle ci-workflow:ci-workflow && git merge --ff-only ci-workflow && git push origin main`).
