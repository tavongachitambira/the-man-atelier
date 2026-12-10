# the-man-atelier

Working name: **The Mane Atelier** — a web platform for an independent hairstyling and haircare business: a premium brand site, owner-approved appointment requests, an owner admin and, later, a curated product shop.

> **Status:** documentation phase. **No application code exists yet.** The brand name, prices, services, hours and policies are `TBD` and tracked in the [open questions](docs/00-start-here/open-questions.md).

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
tooling/    docs-check: validates documentation links and IDs (node tooling/docs-check/check-docs.mjs)
CLAUDE.md   rules for AI coding assistants      HANDOFF.md   session-to-session state
```
The planned code layout (`apps/web`, `packages/database`, `packages/validators`) is specified in [repository structure](docs/10-development/repository-structure.md); it is not created yet.

## Working agreements

- Commit at stable checkpoints; never claim a push succeeded unless it did — see [git workflow](docs/10-development/git-workflow.md).
- Never commit secrets, personal data or business-confidential material: **this repository is public** and MIT-licensed (confirm this is intended — Q-007).
- Never invent business details; write `TBD (Q-nnn)`.

## Licence

MIT — see [LICENSE](LICENSE). Brand assets and photography are not covered by the code licence and should not be committed without the owner's agreement.
