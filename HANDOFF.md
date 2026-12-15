# HANDOFF

> Living session log required by the project's commit/handoff protocol. Update at the end of every work session.

**Last updated:** 2026-12-12 · **Branch:** `main` · **Phase:** **Slice 0 (walking skeleton) is built and pushed but not finished:** the CI workflow could not be pushed because the token lacked the Workflows permission ([KI-18](docs/12-maintenance/known-issues.md)). Finish that, then start Slice 1 ([build sequencing](docs/01-product/roadmap.md#21-build-sequencing-r1-implementation)).

## Current state
- **On `main` (pushed):** `de507e6` Slice 0 code · `47b3f10` pnpm integrity hash and the `db:diff` script · `b53fa28` documentation (environment setup, ADR notes, CI/CD, security, debt and known-issues registers) · plus the commit that adds this file and the ADR-0007 spike outcome. Start of the session was `914738f`.
- **Not on `main`:** local branch `ci-workflow` (one commit: `.github/workflows/ci.yml` and `.github/actions/setup/action.yml`; rejected by GitHub: "refusing to allow a Personal Access Token to create or update workflow … without `workflow` scope") and local branch `spike/adr-0007-auth` (throwaway; **never merge**). Both are delivered as a git bundle and the CI commit also as a patch (see "Repository / push status").
- ADR-0001–0006, 0011 and 0013 Accepted; ADR-0007 (auth), 0009 (media), 0012 (hosting) **Needs evaluation** (0007 now has a spike outcome and a recommendation, the decision is still the developer's); 0008 and 0010 Proposed. Research is desk-based. **Q-070 (build vs buy) has no formal answer: work proceeds on "build, as documented".** Every owner question is unanswered, so anything business-specific is a DEV DEFAULT ("DEV DEFAULT, not a business fact"); Slice 0 contains one fake staff row in the seed and no business content.

## Slice 0 definition of done
| Item | Status |
|---|---|
| CI green | **Not met.** The workflow is written and every step was run locally, but it is not on `main` and has never run on GitHub (KI-18) |
| docs-check clean | Met: 111 files, 725 IDs, 0 errors |
| Concurrency test passes and fails without the constraint | Met on PostgreSQL 18.7 locally (12 simultaneous inserts leave exactly one; the in-suite negative control shows all 12 succeed without the constraint). Not yet run against the `postgres:18` container |
| Real commands replace the "proposed" wording in `environment-setup.md` | Met; the Docker steps are marked not yet verified (KI-19) |
| HANDOFF.md and changelog updated | Met |

## Completed this session (2026-12-12)
- Monorepo shell: pnpm 12.26.0 workspaces and Turborepo with only `apps/web`, `packages/database`, `packages/validators`; `tsconfig.base.json`; one ESLint 10 flat config (React, hooks, jsx-a11y, type-aware promise rules, import boundaries from repository-structure section 5, with `tooling/lint-rules` tests proving they fire); Prettier; `.env.example` with startup validation; `docker-compose.yml` (PostgreSQL 18, Mailpit); `.node-version` 26.14.0.
- `apps/web`: Next.js 16.5.0, route groups `(site)`, `(book)`, `(admin)`, `/api/health` (liveness) and `/api/health/ready` (database), instrumentation that refuses to start on a bad environment, baseline security headers, noindex until launch, plain unbranded CSS, strings in `src/i18n/messages.ts`.
- `packages/database`: Prisma 7.10.1 schema for `staff` and `schedule_entry`; `20261212100000_init`; custom migration `20261212100100_schedule_entry_no_overlap` (btree_gist, two CHECKs, the ADR-0006 exclusion constraint); DEV DEFAULT seed; test helpers in `@repo/database/testing`.
- `appointment_id`: the column and its CHECK exist; the foreign key to `appointment(id)` is added by **Slice 2's migration** (documented in ADR-0006 and the migration).
- Supply chain: 7-day release delay, exact pins, install scripts blocked (`esbuild`, `prisma`, `@prisma/engines` set to false), `trustPolicy: no-downgrade` with two reviewed exceptions, `effect` override for GHSA-7589-6fvf-x4pw, `pnpm audit` clean. Version choices and reasons are in the commit message of `de507e6`.
- Auth spike for ADR-0007 run and recorded in the ADR (status unchanged).
- Documentation updated (see the changelog entry `slice-0`).

## Verification performed (local, Node 26.14.0, PostgreSQL 18.7 from binaries)
- `pnpm format:check`, `pnpm lint` (warnings fail), `pnpm typecheck`, `pnpm test` (17 unit tests: validators 4, database 3, web 10), `pnpm test:integration` (17: database 15, web 2), `pnpm test:tooling` (7), `pnpm build` (Next 16.5.0, Turbopack), `node tooling/docs-check/check-docs.mjs` (0 errors): all passed, with a forced (uncached) turbo run before the code commit.
- Runtime smoke test of the built server: refuses to start without `DATABASE_URL` (names it, no value printed); with a valid environment `/api/health` and `/api/health/ready` answer 200, pages 200/404 as expected, security headers present, `/admin` is `no-store`, `no-referrer` and `noindex`.
- The seed script ran twice against a freshly migrated database (one `staff` row, idempotent) and refused with `APP_ENV=production` and with `APP_ENV` unset; `pnpm dev` (the documented command) started in about 0.3 s and served `/api/health`, `/api/health/ready` (database ok) and the pages. A fresh clone of `main` from GitHub passed the whole pipeline (frozen install in 6.5 s, format, docs, tooling, lint, typecheck, unit, build with no application environment, 17 integration tests).
- The unpushed CI files were checked statically: actionlint 1.7.12 (no problems), zizmor offline (two low-severity suggestions, accepted; see `docs/11-deployment-and-operations/ci-cd.md` section 6), action inputs confirmed at the pinned SHAs, Node 26.14.0 present in the setup-node manifest. The root commands CI runs also passed under Turborepo's strict environment mode (a temporary passthrough for the sandbox-only Prisma placeholder, reverted). A second push of the CI commit with the same token was rejected with the same message.
- A lint probe file (database import in UI code, an unawaited promise, an `img` without alt) was reported by the real config and then removed. `pnpm audit`: no known vulnerabilities. A clean frozen install works.

## Not verified / not done
- **Nothing has run on GitHub Actions.** Unknowns: checkout of a SHA-256 repository (checkout v7's source says it supports it), `setup-node` with Node 26.14.0, installing Corepack on Node 26, the `postgres:18` service container, and whether `prisma migrate diff --exit-code` reports the CHECK and EXCLUDE constraints (which `schema.prisma` cannot express) as drift (KI-18, KI-20).
- `docker compose up` (no Docker in the sandbox, KI-19); `prisma migrate deploy`, `migrate diff` and the `prisma db seed` wrapper (the engine host `binaries.prisma.sh` was unreachable; the harness applied the same SQL and the seed script was run directly, KI-20).
- No UI patterns were fetched from the DesignMotionHQ appendix: Slice 0's UI is deliberately plain. Fetch the relevant pages before building Slice 1's and later UI.

## Remaining / next recommended tasks (in order)
1. **Finish Slice 0.** Give the token Contents **and Workflows** read/write (or push with your own credentials), apply the `ci-workflow` commit to `main`, read the first run end to end and fix what it shows. Then, on a machine with Docker and network: `docker compose up -d`, `pnpm db:migrate`, `pnpm --filter @repo/database db:diff`, `pnpm db:seed`, `pnpm dev`. Enable branch protection with the CI checks as required (TD-16 lists what CI still lacks). Re-check Next.js advisories and adopt the newest 16.5.x that is 7 days old (KI-23).
2. **Decide ADR-0007** (read the spike outcome and recommendation); needed before Slice 3.
3. **Slice 1, services and availability:** pure availability code first (property tests with fast-check), then schema, service, Server Action and thin unbranded UI; per the roadmap, server-side logic first within a slice. Add Tailwind and shadcn/ui only when the first real UI needs them (TD-17).
4. Slices 2–5 in the order of the build sequencing.
5. In parallel, the non-code work: owner conversation on `docs/00-start-here/open-questions.md` groups A and B; Q-070 formal answer; professional review (privacy and consent wording, GST, later e-commerce duties); content plan (photography, releases, copy, services and prices); hands-on mobile audit of local competitor sites; hosting spike (ADR-0012); media spike (ADR-0009).

## Files changed this session
Added: `apps/web`, `packages/database`, `packages/validators`, `tooling/lint-rules`, root `eslint.config.mjs`, `tsconfig.base.json`, `.prettierrc.json`, `.prettierignore`, `.gitattributes`, `.env.example`, `.node-version`, `docker-compose.yml`, `pnpm-lock.yaml`. Rewritten: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.npmrc`. Edited: `.gitignore`, `tooling/docs-check/check-docs.mjs` (formatting only, by Prettier), `README.md`, `CLAUDE.md`, ADR-0002, 0006, 0007, the ADR register, and the docs listed in the changelog. Also added: `apps/web/AGENTS.md`, written by `next dev` (the Next.js agent-rules block); it is committed like the Turborepo one at the root so the tree stays clean. Untouched: `LICENSE`, the root `AGENTS.md`.

## Environment notes for chat-sandbox sessions
The chat sandbox has Node 22, no Docker, no `psql`, and allows only package-registry hosts (not `nodejs.org`, `binaries.prisma.sh` or Docker Hub). What worked: Node 26.14.0 from the npm package `node-linux-x64`; PostgreSQL 18.7 from the npm package `@embedded-postgres/linux-x64` (recreate its library symlinks from `pg-symlinks.json`, run as a non-root user); pnpm 12.26.0 through Corepack; `prisma generate` with `PRISMA_SCHEMA_ENGINE_BINARY` pointing at a placeholder file. Background processes die when a command returns, so start PostgreSQL and run the tests in the same command. Claude Code on a normal machine avoids all of this.

## Known issues and blockers
`docs/12-maintenance/known-issues.md` (KI-01 … KI-23; the Slice 0 ones are KI-18 to KI-23) and `docs/12-maintenance/technical-debt.md` (TD-14 to TD-19 are new). Also: repo is public and MIT (Q-007); name spelling `the-man-atelier` versus "The Mane Atelier" (Q-001); the repository uses the **SHA-256 git object format** (quote 7-character short hashes; confirm each tool and GitHub feature, KI-21).

## How to verify
`pnpm install --frozen-lockfile`, then `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm test:tooling && pnpm build && pnpm docs:check`, and with PostgreSQL running and `DATABASE_URL` set `pnpm test:integration` (see `docs/10-development/environment-setup.md`).

## P0 questions blocking design
Q-001, Q-002, Q-003, Q-006, Q-007, Q-070, Q-010, Q-011, Q-012, Q-014, Q-015, Q-020, Q-021, Q-022, Q-025, Q-041, Q-042, Q-052, Q-060.

## Repository / push status
`main` was pushed in four steps this session (`de507e6`, `47b3f10`, `b53fa28` and the commit that adds this file); the first three succeeded and the remote head matched the local head each time. The one rejected push is the workflow file. Verify with `git fetch && git status -sb` and compare `git log origin/main -1`; **do not assume a push happened without checking.** To land the CI commit after fixing the token: `git fetch <bundle> ci-workflow:ci-workflow && git checkout main && git merge --ff-only ci-workflow && git push origin main` (or `git am ci-workflow.patch`).
