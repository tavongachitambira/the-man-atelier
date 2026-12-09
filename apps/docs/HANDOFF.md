# HANDOFF

> Living session log required by the project's commit/handoff protocol. Update at the end of every work session.

**Last updated:** 2026-12-07 · **Branch:** `main` · **Phase:** documentation only — **no application code, dependencies, package scaffolding or database files exist**

## Current state
Documentation set **v0.1** is complete: 105 Markdown files under `docs/` (structure in `docs/00-start-here/discovery-summary.md`), plus `README.md`, `CLAUDE.md`, `.gitignore` and `tooling/docs-check/check-docs.mjs`. Almost every decision is **Proposed** or **Needs evaluation**; only the brief's own constraints (monorepo; owner approves/rejects appointments) are **Accepted**. Research is **desk-based** (no owner or customer input yet).

## Completed
- Research: method and limits, market landscape (India vs international), competitors/alternatives, customer problems (P-01–16), business problems (B-01–14), opportunities (O-01–22) incl. AI assessment, bibliography (S01–S46).
- Product: vision and positioning, overview, business model (build vs buy), goals/metrics, scope, roadmap R0–R4, 82 features, 18 risks.
- Requirements: SRS, 70 FR, 20 NFR, 28 BR, constraints/assumptions, 52 AC, generated traceability matrix.
- UX/design: personas, roles, 50 stories, 9 use cases, journeys, IA, navigation, design principles/system, UI/UX guidelines (dark-pattern checklist), 30 page specs, accessibility.
- Architecture: system overview, modular-monolith design, diagrams (17 Mermaid blocks), stack evaluation, frontend/backend/integration architecture, ADR-0001–0013.
- Database, API/integrations, security (25 SEC, threat model), privacy (DPDP), payment security, access control, legal map; testing (81 TC, quality gates with the 20 launch checks), development, deployment/operations, maintenance.

## Verification performed
- `node tooling/docs-check/check-docs.mjs` → 0 errors, 0 warnings (links, anchors, 713 IDs, Mermaid sanity, R1 traceability).
- All 17 Mermaid diagrams parsed successfully with Mermaid's own parser (v11) in a scratch directory (not committed); **visual rendering not checked**.
- No application tests exist (no code).

## Remaining / next recommended tasks (in order)
1. **Owner conversation** on `docs/00-start-here/open-questions.md` groups A and B; short customer poll (10–15 people).
2. **Build-vs-buy decision** (Q-070) using `docs/01-product/business-model.md` §4.
3. **Professional review**: privacy/consent wording and children's data, GST position, and (before R2) e-commerce duties and product declarations.
4. **Sign off ADRs** 0001–0006, 0011, 0013; run four spikes: auth (ADR-0007), Prisma + exclusion constraint + concurrent approvals (ADR-0002/0006), hosting + scheduler (ADR-0012), media provider (ADR-0009).
5. **Content plan**: photography, client releases, copy, services and prices.
6. **Hands-on mobile audit** of 6–8 local competitor sites (the research could not do this).
7. Then R0: create the monorepo shell (`apps/web`, `packages/database`, `packages/validators`), CI, `.claude/` configuration.

## Files changed this session
New: everything under `docs/`, `tooling/docs-check/`, `CLAUDE.md`, `HANDOFF.md`, `.gitignore`. Rewritten: `README.md` (title kept). Untouched: `LICENSE`.

## Known issues and blockers
See `docs/12-maintenance/known-issues.md` (KI-01 … KI-17). Key ones: no primary research; many vendor-reported figures; unverified items (GST rate, WhatsApp/SMS/hosting/media pricing, Legal Metrology and cosmetics detail); E-Commerce Amendment Rules 2026 summary rests on one secondary source; repo is **public + MIT** (Q-007); name spelling `the-man-atelier` vs "The Mane Atelier" (Q-001).

## P0 questions blocking design
Q-001, Q-002, Q-003, Q-006, Q-007, Q-070, Q-010, Q-011, Q-012, Q-014, Q-015, Q-020, Q-021, Q-022, Q-025, Q-041, Q-042, Q-052, Q-060.

## Repository / push status
Commits are on local `main`; see the final message of the authoring session for whether the push to `origin` succeeded. **Do not assume it did.**
