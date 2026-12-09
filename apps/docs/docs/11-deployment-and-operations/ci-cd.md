# CI/CD

> **Purpose:** The automated pipeline that enforces quality and security and ships changes safely.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed (GitHub Actions assumed; the repository is on GitHub)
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

Automated update PRs (Dependabot or Renovate) **grouped weekly**, with a **minimum release age** delay before adopting new versions (supply-chain defence; confirm the setting names in the current docs). Runtime dependencies are reviewed, not auto-merged; security fixes for the framework are expedited under the 72 h SLA ([SEC-019](../08-security-and-compliance/security-overview.md)). Lockfile changes are reviewed like code.

## 4. Migrations in CD

Run by the deploy job with the migrator credentials after a backup point exists; never from preview builds against production; failure stops the release; schema drift check on every PR.

## 5. Observability of the pipeline

Required-check status visible on the repository; flaky tests tracked; pipeline duration budget (aim for a PR cycle under ~10 minutes) so the loop stays fast.
