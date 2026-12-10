# Environment Setup

> **Purpose:** How a developer will set up a working machine once the code exists.
> **Status:** Draft v0.1 · 2026-12-07 · **Proposed — none of these commands exist yet.** Validate and correct at the start of R1.
> **Related:** [Environment variables](environment-variables.md) · [Repository structure](repository-structure.md) · [CI/CD](../11-deployment-and-operations/ci-cd.md)

## 1. Prerequisites

| Tool | Version policy |
|---|---|
| Git | Current stable |
| Node.js | Current LTS (pinned in `engines` and a version file) |
| pnpm | Via Corepack, version pinned in `packageManager` |
| Docker (with Compose) | For local PostgreSQL and Mailpit |
| A modern browser + Playwright browsers | Installed by the test setup |

Linux, macOS and Windows with WSL2 are supported; **Linux or WSL2 is recommended** for the most consistent tooling. Add a `.gitattributes` to normalise line endings if Windows editors are used outside WSL.

## 2. First run (target workflow)

```
git clone https://github.com/tavongachitambira/the-man-atelier.git
cd the-man-atelier
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env.local        # fill in local values (see environment-variables.md)
docker compose up -d              # PostgreSQL + Mailpit
pnpm db:migrate && pnpm db:seed   # schema + clearly fake development data
pnpm dev                          # app on localhost
```
Checks before committing: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` for flow changes. Script names are proposals.

## 3. Local services

PostgreSQL (same major as production) · Mailpit (view outgoing email at a local web UI) · optional fake adapters for media and payments so no vendor account is needed to develop.

## 4. Safety rules

Never use production credentials or data locally · `.env*` files are git-ignored; only `.env.example` (fake values) is committed · use a password manager; enable MFA on GitHub and every vendor account · do not paste secrets or personal data into issue trackers or AI prompts.

## 5. Troubleshooting (to be extended)

Port conflicts for PostgreSQL → change the compose port · Prisma client out of date → run the generate step · Playwright browsers missing → run its install command · email not arriving → check Mailpit and the outbox job log.
