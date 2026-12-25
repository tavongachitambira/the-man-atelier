# Repository Structure

> **Purpose:** The target monorepo layout, the rules that keep it healthy, and the current state of the repository. Slice 0 created `apps/web`, `packages/database`, `packages/validators` and the root tooling; everything else listed below is still only specified.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed ([ADR-0003](../05-architecture/adr/0003-monorepo-pnpm-turborepo.md) holds the package-justification test and verdicts)
> **Related:** [Coding standards](coding-standards.md) · [Architecture design](../05-architecture/architecture-design.md) · [Development workflow](development-workflow.md)

## 1. Current state

The repository started as an empty GitHub-initialised repo (MIT `LICENSE`, one-line `README.md`); a documentation phase added `docs/` and project guidance. **Slice 0 (2026-12-12) added the monorepo shell:** pnpm workspaces and Turborepo with exactly `apps/web`, `packages/database` and `packages/validators`; `tsconfig.base.json`, one ESLint flat config, Prettier, `.env.example`, `docker-compose.yml`, `.node-version`, and `tooling/lint-rules` (the import-boundary rules and a test that proves they fire). Packages are scoped `@repo/*` until the brand is final (Q-001). Not created: `apps/admin`, `packages/ui|auth|config|types|utils|api`, the `.claude/` folder. The CI workflow is on `main` and passes ([KI-18](../12-maintenance/known-issues.md), resolved 2026-12-25).

## 2. Target layout at the start of R1

```
the-man-atelier/
├── apps/
│   └── web/                      # Next.js app: public site, request flow, (admin) route group, API handlers
│       └── src/
│           ├── app/              # routes: (site) (book) (admin) api …
│           ├── modules/          # catalog-services, scheduling, booking, customers, content,
│           │                     # media, notifications, identity, analytics-admin, platform
│           │   └── <module>/{index.ts, domain/, application/, data/, adapters/}
│           ├── components/       # ui primitives → composites → patterns
│           └── styles/           # design tokens
├── packages/
│   ├── database/                 # schema, migrations (incl. custom SQL), client, seed, test helpers
│   └── validators/               # Zod schemas shared by client and server
├── docs/                         # this documentation
├── tooling/
│   └── docs-check/               # documentation link/ID checker (exists now)
├── .github/                      # workflows, PR template, CODEOWNERS
├── CLAUDE.md  HANDOFF.md  README.md  LICENSE
├── package.json  pnpm-workspace.yaml  turbo.json  tsconfig.base.json
└── eslint.config.mjs  prettier config  .gitignore  .env.example
```

## 3. Differences from the brief's candidate tree, and why

| Brief | Here | Reason |
|---|---|---|
| `apps/admin` | Not created | Admin is a route group in `apps/web` ([ADR-0005](../05-architecture/adr/0005-single-web-app-with-admin-route-group.md)) |
| `packages/ui`, `auth`, `config`, `api` | Deferred | One consumer / app-coupled / no second client ([ADR-0003](../05-architecture/adr/0003-monorepo-pnpm-turborepo.md)) |
| `packages/types`, `utils` | Rejected | Types derive from Zod/Prisma; "utils" becomes a dumping ground |
| `tsconfig.base.json` **and** `packages/config` | Root `tsconfig.base.json` only | Avoid two homes for one responsibility |
| `tooling/` | Only `docs-check` for now | Add scripts when they exist |

## 4. Extraction triggers (when to create a package or app)

| Create | When |
|---|---|
| `packages/ui` | A second app or tool consumes the components |
| `packages/auth` | Admin is split out or a second app needs sessions |
| `packages/config` | A second app needs shared lint/TS/Tailwind presets |
| `packages/api` | The first non-web client is approved |
| `apps/admin` | See ADR-0005 triggers |
| A worker app | Jobs outgrow platform limits |

## 5. Dependency rules (enforced in CI)

1. `apps/*` may import `packages/*`; packages never import apps.
2. `packages/validators` imports nothing from the monorepo; `packages/database` may not import validators or any app code.
3. Inside `apps/web`: module rules in [architecture design §1](../05-architecture/architecture-design.md) (public `index.ts` only, dependencies point down, no cycles); UI code never imports a module's `data/` layer.
4. Server-only code is marked `server-only`; client components import no server modules.
5. Tooling: a boundary-checking rule (lint plugin or dependency-graph checker) fails the build on violations.

**Enforcement in Slice 0:** rules 1–4 are ESLint `no-restricted-imports` configurations in `tooling/lint-rules/boundaries.mjs` (no extra dependency; the module table from the architecture design is data in that file), run by `pnpm lint`, and `pnpm test:tooling` proves they fire. They match import specifiers, so they cannot see cycles or relative paths that climb into another module ([TD-15](../12-maintenance/technical-debt.md)); `server-only` marks server modules and the bundler rejects a client import of one.

## 6. Naming and housekeeping

Packages are scoped (`@<brand-slug>/database`) once the brand is final (Q-001); folders are kebab-case; one default export per React component file is avoided in favour of named exports; configuration lives at the root unless a package owns it.

## 7. AI-assistant configuration

`CLAUDE.md` at the root is the entry point (exists). A `.claude/` folder (rules, commands, skills, agents, hooks, settings — modelled on the supplied diagram [S46](../01-product/research/bibliography.md)) is **deferred** until code and tooling exist, because hooks and commands would reference tools that are not installed yet. See [development workflow §5](development-workflow.md).
