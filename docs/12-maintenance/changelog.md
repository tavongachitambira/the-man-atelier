# Changelog

> **Purpose:** History of notable changes to the documentation (and, later, the product). Format follows *Keep a Changelog*; versions follow SemVer once code exists.
> **Status:** Living document · last updated 2026-12-09
> **Related:** [Documentation guide §4](../00-start-here/documentation-guide.md) · [`HANDOFF.md`](../../HANDOFF.md)

## [docs-0.1.1] — 2026-12-09

### Changed
- **Repository layout restored:** the docs set had been placed inside the Turborepo starter's `apps/docs/` (with `docs/` renamed to `adr/` to avoid `docs/docs`). It is back at the repository root as `docs/`, with `CLAUDE.md`, `HANDOFF.md`, `README.md`, `.gitignore` and `tooling/docs-check` at the root, as `repository-structure.md` specifies. The unused starter scaffold (`apps/web`, `apps/docs`, `packages/*`, its lockfile) was removed.
- **Roadmap:** new section 2.1 *Build sequencing* (vertical slices 0–5, server-side logic first within a slice, public site last), linked from the development workflow.
- **ADRs:** ADR-0001–0006, 0011 and 0013 accepted as written (2026-12-09); ADR-0007, 0009 and 0012 remain *Needs evaluation*; the register was updated.
- **Decisions recorded:** Prettier as the formatter; single-developer practice of committing to `main` at stable checkpoints; DEV DEFAULT rule for seed/config.
- **Wording:** neutral pronouns for the owner (nine occurrences).
- **`CLAUDE.md`:** phase line (implementation started, limited to the slice in progress), DEV DEFAULT exception, ADR status wording.
- Corrected the clone URL in `environment-setup.md`.

### Added
- `docs/04-design/ui-ux-implementation-playbook.md` — the supplied client-side playbook (S41) with an appendix listing the DesignMotionHQ pattern pages supplied for client-side work.

## [docs-0.1.0] — 2026-12-07

### Added
- **Research:** method and limits, market landscape (India context and international observations), competitor and alternatives analysis, customer problem register (P-01–P-16), business problem register (B-01–B-14), opportunity evaluation (O-01–O-22) with AI assessment, bibliography (S01–S46).
- **Product:** vision and positioning evaluation, overview, business model with build-vs-buy, goals and metrics, scope, roadmap (R0–R4), feature catalogue, risk register (RISK-01–18).
- **Requirements:** SRS, functional (FR), non-functional (NFR), business rules (BR), constraints (C) and assumptions (A), acceptance criteria (AC).
- **Users and experience:** personas, roles and permissions, user stories, use cases, journeys, information architecture, navigation.
- **Design:** principles and direction, design system, UI/UX guidelines with an honesty (dark-pattern) checklist, page specifications, accessibility guidelines.
- **Architecture:** system overview, modular-monolith design, diagrams, technology evaluation, frontend/backend/integration architecture, ADR register and ADR-0001–0013.
- **Database:** overview, data model, ERD, logical schema, data dictionary, integrity and migrations.
- **API and integrations:** overview, conventions, operation catalogue, authentication and authorization, payments, notifications, media, third-party register.
- **Security and compliance:** security overview with SEC requirements, threat model, privacy (DPDP), payment security, access control, legal map.
- **Testing, development, operations, maintenance:** strategy, plan, test types, test cases, quality gates (20 checks mapped); repository structure, standards, git workflow with the commit/handoff protocol, environment, workflow; deployment, CI/CD, monitoring, backup, incident response; known issues, technical debt, future improvements.
- Traceability: generated matrix (feature → FR → story → AC → TC) and enforcement of R1 coverage in `tooling/docs-check`.
- Root: `README.md`, `CLAUDE.md`, `HANDOFF.md`, `.gitignore`; `tooling/docs-check` documentation checker (links, anchors, IDs, Mermaid sanity, traceability).

### Notes
- No application code, dependencies, package scaffolding or database files were created (brief §12).
- Only the brief's own constraints are marked **Accepted**; all other decisions are **Proposed** or **Needs evaluation**.
