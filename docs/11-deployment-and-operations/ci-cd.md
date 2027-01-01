# CI/CD

> **Purpose:** The automated pipeline that enforces quality and security and ships changes safely.
> **Status:** v0.3 · 2026-12-25 · Slice 0 workflow (GitHub Actions) **on `main` and passing**: first run 2026-12-25 ([KI-18](../12-maintenance/known-issues.md), resolved). Branch protection is **not enabled yet** (section 6). Sections 1–5 remain the target design
> **Related:** [Quality gates](../09-testing-and-quality/quality-gates.md) · [Security testing](../09-testing-and-quality/security-testing.md) · [Deployment guide](deployment-guide.md)

## 1. Pipeline stages

| Stage | Content | Blocks merge |
|---|---|---|
| Install | Frozen lockfile; cached package store; pinned Node/pnpm | Yes |
| Static | Format check, lint (incl. a11y and boundary rules), type check | Yes |
| Unit/component | Vitest, React Testing Library | Yes |
| Integration | PostgreSQL service container + Mailpit; migrations from scratch and from the previous schema; concurrency suites | Yes |
| Build | Production build; bundle and image budgets | Yes |
| E2E | Playwright against the built app (smoke on PR; full matrix on release candidates) | Yes (smoke) |
| Security | CodeQL/semgrep, dependency audit/OSV, gitleaks, licence check | Yes (critical/high) |
| Docs | `tooling/docs-check` (links, IDs, ADR/Q references) | Yes |
| Preview deploy | Per PR; DAST baseline on release candidates | Informational/Yes for RC |
| Release | Tag → deploy → migrate (migrator role) → smoke → notify | Manual approval for production |

Turborepo caches and orders tasks (generate → build → test); run only affected packages on PRs.

## 2. Pipeline security

- Least-privilege `GITHUB_TOKEN` permissions per job; **pin third-party actions by commit SHA**; review action updates.
- No secrets exposed to workflows triggered from forks; production secrets only in the protected deploy job; use short-lived OIDC credentials where the host supports it.
- Branch protection: required checks, no force-push, review for sensitive paths (CODEOWNERS).
- Build logs never print secrets; artifacts retained briefly.

## 3. Dependency updates

Automated update PRs (Dependabot or Renovate) **grouped weekly**, with a **minimum release age** delay before adopting new versions (supply-chain defence; setting names verified in Slice 0: `minimumReleaseAge`, see section 6). Runtime dependencies are reviewed, not auto-merged; security fixes for the framework are expedited under the 72 h SLA ([SEC-019](../08-security-and-compliance/security-overview.md)). Lockfile changes are reviewed like code.

## 4. Migrations in CD

Run by the deploy job with the migrator credentials after a backup point exists; never from preview builds against production; failure stops the release; schema drift check on every PR.

## 5. Observability of the pipeline

Required-check status visible on the repository; flaky tests tracked; pipeline duration budget (aim for a PR cycle under ~10 minutes) so the loop stays fast.

## 6. Slice 0 implementation (2026-12-12)

The workflow is `.github/workflows/ci.yml` with the composite action `.github/actions/setup`. **First run, 2026-12-25:** the CI commit (`17e0c41`) reached `main` once the token had the *Workflows* permission ([KI-18](../12-maintenance/known-issues.md), resolved), and run 51731223384 (event `push`) passed: all five jobs and every step reported success, with no annotations, in about 50 seconds. It was read through GitHub's API (job and step results, timings and annotations), not from the log text, because the authoring sandbox cannot reach the hosts GitHub redirects log downloads to. The next push, `ab32489` (Next.js 16.5.3), passed the same five jobs (run 51732803533). Slice 1's tests and migrations ran in this pipeline, so the earlier "passed locally, not in CI" caveat no longer applies; what the first run confirmed is in [KI-20](../12-maintenance/known-issues.md) and [KI-21](../12-maintenance/known-issues.md).

| Job | Steps |
|---|---|
| `docs` | `node tooling/docs-check/check-docs.mjs` |
| `static` | `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test:tooling` |
| `unit` | `pnpm test` |
| `integration` | `postgres:18` service container, then `pnpm --filter @repo/database db:migrate` (the real Prisma deploy path), `db:diff` (drift check) and `pnpm test:integration` |
| `build` | `pnpm build` with **no** application environment passed: the build must not need secrets |
| `e2e` | Added 2026-12-30 (Slice 2 part 4b): `postgres:18` and Mailpit service containers, `db:migrate`, the DEV DEFAULT seed, `pnpm build`, Playwright's Chromium, `pnpm test:e2e`. Its check is named `End-to-end tests (Playwright, PostgreSQL 18, Mailpit)`. First green on 2026-12-31 (runs 52961729071 and 52962901422) and now in the ruleset below |

Choices and why:

- **Pinned by commit SHA:** `actions/checkout` v7.0.1 and `actions/setup-node` v7.2.0 (each at least a week old when pinned; the SHAs are in the workflow). Checkout v7 reads the repository's object format and runs `git init --object-format=sha256`, which this SHA-256 repository needs; confirmed on the first run: all five checkouts succeeded ([KI-21](../12-maintenance/known-issues.md)).
- **Least privilege:** workflow permissions `contents: read`; checkout does not persist credentials; runner `ubuntu-24.04`; per-job timeouts; pull-request runs cancel superseded runs, `main` runs do not.
- **Toolchain:** Node from `.node-version`. Node 25 and later do not bundle Corepack, so the setup action installs `corepack@0.36.0`, runs `corepack enable`, and pnpm comes from `packageManager` (with its integrity hash). `pnpm install --frozen-lockfile` also re-checks the supply-chain policies against the lockfile.
- **PostgreSQL major** is the same in `docker-compose.yml` and the service container (`postgres:18`).
- **Pushing workflow files** needs a token with the Workflows permission (fine-grained) or the `workflow` scope (classic); Contents alone is rejected. A second attempt with the same token was rejected identically, and so was a third on 2026-12-15 with a token pasted in the chat sandbox, which could push other commits (five went through) but not the workflow file. On 2026-12-25 a fine-grained token with *Workflows: Read and write* pushed it (`17e0c41`).
- **Checked without GitHub**, before the first run, on the unpushed files: actionlint 1.7.12 reports no problems; zizmor (offline) reports only two low-severity suggestions, both accepted (the exact-pinned `npm install --global corepack@0.36.0` is an ad-hoc install outside the lockfile, and GitHub's newer `$/` self-repository syntax for the local action is not adopted until it has been seen to work on a runner); the `with:` inputs exist at the pinned action commits (`persist-credentials`, `node-version-file`, and `package-manager-cache`, which switches off setup-node's automatic caching); Node 26.14.0 is in the `actions/node-versions` manifest; and the root commands the jobs run (`pnpm format:check`, `lint`, `typecheck`, `test`, `test:tooling`, `build`, `test:integration`) passed locally under Turborepo's strict environment mode.
- **Branch protection to enable once the workflow has run once** (a status check can only be required after GitHub has seen it). The six checks are named `Docs check`, `Format, lint, typecheck`, `Unit tests`, `Integration tests (PostgreSQL 18)`, `Production build` and `End-to-end tests (Playwright, PostgreSQL 18, Mailpit)`. Suggested ruleset for `main` (Settings, Rules, Rulesets): restrict deletions and block force pushes; require those six status checks; put the repository admin on the bypass list. The bypass matters because the project commits straight to `main` at checkpoints: a required status check has to pass *before* the change lands, so without a bypass every direct push would be refused and the flow would have to become pull requests. With the bypass the rule still stops accidents by anyone else and shows a red mark when a direct push breaks the build; switch to pull requests when a second person joins. Also worth enabling (free for public repositories, and TD-16 lists them as missing): secret scanning with push protection, which would have caught a token committed by mistake, and Dependabot security alerts.
- **Branch protection status (2026-12-25): not enabled.** The workflow has now run, so the five checks exist, but the token used in the authoring sessions has no *Administration* permission (creating a ruleset returned 403). The ruleset is in [`.github/rulesets/main.json`](../../.github/rulesets/main.json) for the repository admin to import (Settings, Rules, Rulesets, New ruleset, Import a ruleset); it blocks deletion and force pushes, requires the six checks (the end-to-end one added on 2026-12-31) and keeps the admin bypass. The checks are pinned to the GitHub Actions app (id 15368); if a required check waits forever, remove the `integration_id` lines. Secret scanning with push protection and Dependabot alerts are not enabled either (same permission).
- **Not yet in CI** ([TD-16](../12-maintenance/technical-debt.md)): package-store caching, CodeQL or semgrep, secret scanning, a dependency-audit job (`pnpm audit` was clean on 2026-12-12), preview deploys and branch protection.
