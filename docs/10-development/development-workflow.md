# Development Workflow and AI-Assisted Development

> **Purpose:** The day-to-day loop from story to release, readiness and done definitions, and how AI coding assistants are configured and constrained.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Git workflow](git-workflow.md) · [Testing strategy](../09-testing-and-quality/testing-strategy.md) · [Quality gates](../09-testing-and-quality/quality-gates.md) · [Build sequencing](../01-product/roadmap.md#21-build-sequencing-r1-implementation)

## 1. The loop

1. Pick the next item from [HANDOFF.md](../../HANDOFF.md) / the [feature list](../01-product/feature-list.md), in [slice order](../01-product/roadmap.md#21-build-sequencing-r1-implementation); confirm its FR/AC/TC IDs and open `Q-` blockers.
2. Branch; write or update the failing tests (acceptance criteria first for risky logic).
3. Implement in the right module and layer; keep domain code pure.
4. Run format, lint, types, unit, integration (and E2E if the flow changed).
5. Self-review with the [checklist](coding-standards.md); update docs and IDs.
6. Pull request → CI gates → merge → deploy to preview → verify on a phone.
7. Update `HANDOFF.md` at the end of the session.

## 2. Definition of Ready

User/problem ID · acceptance criteria written · UX states listed (loading, empty, error…) · data/API impact known · blockers (`Q-`) resolved or defaulted · security impact considered.

## 3. Definition of Done

Acceptance criteria pass · tests at the right levels · accessibility checked · security checklist items considered · analytics events (if any) added to the taxonomy · documentation and changelog updated · no new lint/type errors · works at 360 px.

## 4. Feature flags

R2/R3 code can merge dark behind flags so `main` stays releasable; flags are removed once the feature is live.

## 5. AI-assisted development (CLAUDE.md and `.claude/`)

The supplied diagram ([S46](../01-product/research/bibliography.md)) shows the standard Claude Code layout. Mapping to this project:

| Element | Purpose here | Status |
|---|---|---|
| `CLAUDE.md` (root) | Entry point loaded each session: project facts, rules, repo map, commit/handoff protocol, the 20-check block | **Created** |
| `CLAUDE.local.md` | Developer-private overrides (git-ignored) | Optional, per developer |
| `.mcp.json` | Shared tool integrations (e.g. GitHub) | Deferred — decide per need and security review |
| `.claude/settings.json` | Permissions and tool access | Deferred until tooling exists |
| `.claude/rules/*.md` | Path-scoped rules: `code-style.md`, `testing.md`, `api-conventions.md`, `security.md` | Deferred — content already exists as docs ([coding standards](coding-standards.md), [testing](../09-testing-and-quality/testing-strategy.md), [API conventions](../07-api-and-integrations/api-conventions.md)); thin pointers will be added with code |
| `.claude/commands/` | Repeatable workflows, e.g. `/review`, `/fix-issue`, `/docs-check` | Deferred |
| `.claude/skills/` | Auto-triggered playbooks (e.g. release, migration) | Deferred |
| `.claude/agents/` | Roles such as `code-reviewer`, `security-auditor` | Deferred — useful for the authorization and webhook review |
| `.claude/hooks/` | Pre/post tool automation (block unsafe shell commands, run format/lint) | Deferred — needs real scripts |

**Why deferred:** hooks, commands and agents reference tooling that does not exist yet; creating them now would produce placeholders. They are created in R0/R1 alongside the first scaffold.

### Guardrails for any AI assistant

- Never invent business details; use `TBD (Q-nnn)`.
- Read the relevant doc and ADR before changing behaviour; propose an ADR for architectural changes.
- Run the checks; never claim success without them; report honestly, including failures and unpushed work.
- Never put secrets or personal data in prompts, code, tests or commits.
- Keep changes small and reviewable; do not modify unrelated files or dependencies without a stated reason.
- Follow the [commit and handoff protocol](git-workflow.md#3-commit-and-handoff-protocol-from-the-brief).
