# Git Workflow and Commit/Handoff Protocol

> **Purpose:** How work is branched, committed, reviewed and handed off — including the project's **GitHub Commit and Handoff Protocol**.
> **Status:** Draft v0.1 · 2026-12-07 · The protocol rules come from the project brief; the rest is **Proposed**
> **Related:** [`HANDOFF.md`](../../HANDOFF.md) · [CI/CD](../11-deployment-and-operations/ci-cd.md) · [Development workflow](development-workflow.md)

## 1. Branching

Trunk-based: `main` is always releasable. Short-lived branches `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`. Merge by pull request (squash or rebase) after checks pass. Branch protection on `main`: required checks, no force-push, linear history. Releases tagged `vMAJOR.MINOR.PATCH`.

**Current practice (decided 2026-12-09, single developer):** commit directly to `main` at stable checkpoints, after lint, types, tests and build pass, and keep `main` green once CI exists. The pull-request flow above applies once a second contributor joins or branch protection is switched on. Spikes (for example the authentication spike for [ADR-0007](../05-architecture/adr/0007-authentication-strategy.md)) live on throwaway branches whose code is never merged; only their findings are recorded in the ADR.

## 2. Commits

**Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, `ci:`) with a body that says *why*. Reference IDs (`F-BKG-01`, `FR-…`, `ADR-…`) when relevant. Never commit secrets, `.env` files, personal data or business-confidential material — the repository is **public** (Q-007); secret-scanning push protection is on.

## 3. Commit and Handoff Protocol (from the brief)

1. Work until a **meaningful, stable unit** is complete; do **not** commit every minor edit; commit at a logical task or safe checkpoint.
2. **Run relevant tests, lint or build checks before committing** whenever possible.
3. Before approaching a usage limit, make sure completed work is **committed and pushed** to the correct branch.
4. If the task cannot finish in the session, commit the safe progress and update **`HANDOFF.md`** with current state, completed work, remaining tasks, files changed and known issues.
5. **Never claim changes were pushed unless the push succeeded.**
6. When commit and push are done, **report** the commit hash, summary, test results and the next recommended task.
7. Do not leave completed work uncommitted when ending a session due to limits; do not stop mid-task just to create a commit.

## 4. `HANDOFF.md` format

Last updated + branch + phase · Current state · Completed · Remaining (ordered) · Files changed since last handoff · Known issues/blockers · How to verify (commands) · Next recommended task · Open questions that block work (link to `Q-` IDs).

## 5. Pull requests

Template: problem/ID · what changed · how tested · screenshots (mobile + desktop) · security and accessibility notes · docs updated · migration notes. CODEOWNERS routes security-sensitive paths (auth, payments, migrations) for review.

## 6. Hygiene

Rebase before merge; delete merged branches; protect tags; optional signed commits; weekly dependency PRs reviewed, not auto-merged for runtime dependencies ([CI/CD](../11-deployment-and-operations/ci-cd.md)).
