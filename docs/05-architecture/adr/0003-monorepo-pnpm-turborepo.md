# ADR-0003: Monorepo with pnpm workspaces and Turborepo; package-justification test

- **Status:** **Accepted** (monorepo from the start — brief; tooling and package set accepted as written 2026-12-09) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Repository structure](../../10-development/repository-structure.md) · [RISK-18](../../01-product/risk-register.md)

## Context
The brief mandates a monorepo and offers a candidate tree: `apps/web`, `apps/admin`, `packages/{ui,database,auth,types,validators,config,api,utils}`, `docs`, `tooling`. It also says not to create packages without a clear responsibility.

## Decision
Use **pnpm workspaces + Turborepo**. Create a package **only if** it passes the test: *(1) one clear responsibility **and** (2) a second consumer exists or is concretely planned, **or** a security/isolation/lifecycle reason applies.* Applying it:

| Candidate | Verdict | Reason |
|---|---|---|
| `apps/web` | **Create** | The product |
| `apps/admin` | **Do not create** | See [ADR-0005](0005-single-web-app-with-admin-route-group.md) |
| `packages/database` | **Create** | Distinct lifecycle (schema, migrations incl. raw SQL, seed, test helpers); future worker/scripts |
| `packages/validators` | **Create** | Contracts shared by client forms, server and future clients |
| `packages/ui` | Defer | One consumer; start in `apps/web/src/components`; extract at a second consumer |
| `packages/auth` | Defer | Tightly coupled to the app; extract if admin splits |
| `packages/config` | Defer | Root-level `tsconfig.base.json` and lint config suffice for one app |
| `packages/types` | **Reject** | Types derive from Zod and Prisma; a "types" package becomes a dumping ground |
| `packages/utils` | **Reject** as a catch-all | Promote specific utilities (money, time) into modules; name any future package by responsibility |
| `packages/api` | Defer | First non-web client triggers it |
| `tooling/` | Only when scripts exist | One docs-check script exists now |

## Alternatives considered
Single-package repo (simplest, but contradicts the brief) · npm/yarn workspaces · Nx (heavier) · Turborepo skipped (pnpm scripts only).

## Consequences
+ Small surface, easy for one developer; boundaries documented with extraction triggers. − Turborepo gives modest benefit with one app (task ordering, CI cache) — keep its config minimal.

## What could change this
A second app, a worker, or a mobile client appears.
