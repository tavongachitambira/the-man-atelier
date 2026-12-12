# HANDOFF

> Living session log required by the project's commit/handoff protocol. Update at the end of every work session.

**Last updated:** 2026-12-09 · **Branch:** `main` · **Phase:** implementation started, limited to the slice in progress ([build sequencing](docs/01-product/roadmap.md#21-build-sequencing-r1-implementation)). Docs housekeeping is done; **Slice 0 (walking skeleton) is next** — no application code exists yet.

## Current state
Documentation set v0.1 (105 Markdown files under `docs/`) plus `README.md`, `CLAUDE.md`, `HANDOFF.md`, `.gitignore` and `tooling/docs-check/check-docs.mjs`, all at the repository root. ADR-0001–0006, 0011 and 0013 are **Accepted** (as written, 2026-12-09); ADR-0007 (auth), 0009 (media) and 0012 (hosting) are **Needs evaluation**; 0008 and 0010 are Proposed. Research is desk-based (no owner or customer input yet). The remaining root files from the Turborepo starter (`package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.npmrc`, `AGENTS.md`) are placeholders that Slice 0 rewrites.

## Completed (2026-12-09 session, docs only)
- Restored the documented layout: the docs set had been moved into the starter's `apps/docs/` (and `docs/` renamed `adr/`); it is back at the root as `docs/` and the unused starter scaffold was removed.
- Roadmap section 2.1 *Build sequencing* (slices 0–5), linked from the development workflow.
- Neutral wording for the owner (no gendered pronouns).
- ADR acceptance and register update; recorded decisions: Prettier, commit directly to `main` at stable checkpoints, DEV DEFAULT rule for seed/config.
- Added `docs/04-design/ui-ux-implementation-playbook.md` (supplied playbook) with an appendix of the supplied DesignMotionHQ pattern pages.
- `CLAUDE.md` phase line, this file and the changelog updated.

## Verification performed
- `node tooling/docs-check/check-docs.mjs` → 0 errors, 0 warnings after every docs commit.
- No application tests exist yet.

## Remaining / next recommended tasks (in order)
1. **Slice 0, walking skeleton:** pnpm workspaces + Turborepo with only `apps/web`, `packages/database`, `packages/validators`; root `tsconfig.base.json`, ESLint flat config, Prettier, `.env.example` with startup env validation, docker-compose for PostgreSQL + Mailpit; Next.js App Router shell with route groups and `/api/health`; Prisma schema for `staff` and `schedule_entry`, a custom SQL migration for the exclusion constraint (ADR-0006) and a clearly fake seed; a concurrency integration test on real PostgreSQL that is shown to fail without the constraint; CI (frozen install, lint, types, unit, integration, build, docs-check; actions pinned by SHA, least privilege); supply-chain settings (lockfile, release-age delay, install scripts blocked); the time-boxed auth spike for ADR-0007 on a throwaway branch, outcome recorded in the ADR.
2. Slices 1–5 in the order of the build sequencing.
3. In parallel, the non-code work: owner conversation on `docs/00-start-here/open-questions.md` groups A and B; Q-070 formal answer; professional review (privacy/consent wording, GST, later e-commerce duties); content plan (photography, releases, copy, services and prices); hands-on mobile audit of local competitor sites; hosting spike (ADR-0012); media spike (ADR-0009).

## Files changed this session
Moved to the root: `docs/` (105 files), `CLAUDE.md`, `HANDOFF.md`, `README.md`, `.gitignore`, `tooling/docs-check/`. Removed: the Turborepo starter (`apps/web`, `apps/docs` app, `packages/ui`, `packages/eslint-config`, `packages/typescript-config`, `pnpm-lock.yaml`, duplicate `apps/docs/LICENSE`). Added: `docs/04-design/ui-ux-implementation-playbook.md`. Edited: roadmap, development workflow, ADR register and eight ADRs, coding standards, git workflow, environment setup, data integrity, UI/UX guidelines, frontend architecture, bibliography, changelog, nine files for neutral wording. Untouched: root `LICENSE`.

## Known issues and blockers
See `docs/12-maintenance/known-issues.md` (KI-01 … KI-17). Also: **Q-070 (build vs buy) has no formal answer**; work proceeds on the assumption "build, as documented". All owner questions are unanswered, so anything business-specific is a DEV DEFAULT ("DEV DEFAULT, not a business fact"). The repository uses the **SHA-256 git object format**, which is unusual: confirm that the first CI run's checkout step works. Repo is public + MIT (Q-007); name spelling `the-man-atelier` vs "The Mane Atelier" (Q-001).

## How to verify
`node tooling/docs-check/check-docs.mjs` (expect 0 errors). Code checks will be listed here once Slice 0 lands.

## Next recommended task
Slice 0 (see above), then Slice 1 (services + availability).

## P0 questions blocking design
Q-001, Q-002, Q-003, Q-006, Q-007, Q-070, Q-010, Q-011, Q-012, Q-014, Q-015, Q-020, Q-021, Q-022, Q-025, Q-041, Q-042, Q-052, Q-060.

## Repository / push status
The authoring session reports the push result in its final message. Verify with `git fetch && git status -sb` and compare `git log origin/main -1`. **Do not assume a push happened without checking.**
