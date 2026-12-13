# the-man-atelier

Working name: **The Mane Atelier** — a web platform for an independent hairstyling and haircare business: a premium brand site, owner-approved appointment requests, an owner admin and, later, a curated product shop.

> **Status:** documentation phase complete; **implementation has started: Slice 0 (walking skeleton) is built** (see `HANDOFF.md`). The brand name, prices, services, hours and policies are `TBD` and tracked in the [open questions](docs/00-start-here/open-questions.md).

## Where to start

| You are… | Read |
|---|---|
| The owner | [Discovery summary](docs/00-start-here/discovery-summary.md) → [Open questions](docs/00-start-here/open-questions.md) |
| A developer | [Start here](docs/00-start-here/README.md) → [ADR register](docs/05-architecture/adr/README.md) → [`HANDOFF.md`](HANDOFF.md) → [`CLAUDE.md`](CLAUDE.md) |
| A designer or reviewer | [Documentation map](docs/00-start-here/README.md#3-document-map) |

## Repository layout

```
docs/       product, requirements, UX, design, architecture (+ ADRs), database, API, security,
            testing, development, operations, maintenance
apps/web, packages/database, packages/validators   the application (Slice 0)
tooling/    docs-check (documentation links and IDs) and lint-rules (import-boundary rules and their test)
CLAUDE.md   rules for AI coding assistants      HANDOFF.md   session-to-session state
```
Code lives in `apps/web` (Next.js), `packages/database` (Prisma schema, migrations, tests) and `packages/validators` (shared Zod schemas); see [repository structure](docs/10-development/repository-structure.md). Setup and commands: [environment setup](docs/10-development/environment-setup.md).

## Working agreements

- Commit at stable checkpoints; never claim a push succeeded unless it did — see [git workflow](docs/10-development/git-workflow.md).
- Never commit secrets, personal data or business-confidential material: **this repository is public** and MIT-licensed (confirm this is intended — Q-007).
- Never invent business details; write `TBD (Q-nnn)`.

## Licence

MIT — see [LICENSE](LICENSE). Brand assets and photography are not covered by the code licence and should not be committed without the owner's agreement.
