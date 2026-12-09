# Changelog

> **Purpose:** History of notable changes to the documentation (and, later, the product). Format follows *Keep a Changelog*; versions follow SemVer once code exists.
> **Status:** Living document · last updated 2026-12-07
> **Related:** [Documentation guide §4](../00-start-here/documentation-guide.md) · [`HANDOFF.md`](../../HANDOFF.md)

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
