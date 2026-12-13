# Start Here

> **Purpose:** Orient anyone opening this documentation: what it is, how far it can be trusted, where to read first, and what is needed from the owner.
> **Status:** Draft v0.1 · 2026-12-07 · Documentation phase complete; **implementation started 2026-12-09, Slice 0 (walking skeleton) built 2026-12-12** — see `HANDOFF.md`
> **Related:** [Documentation guide](documentation-guide.md) · [Open questions](open-questions.md) · [Discovery summary](discovery-summary.md)

## 1. What this is

An evidence-based product and software specification for a platform for an **existing independent hairstyling business** (one owner-stylist; services plus haircare products; local customers; appointment requests approved by the owner). The working name is **"The Mane Atelier"** (repo `the-man-atelier`); the final brand name is **TBD** (Q-001). Nothing about the business — name, prices, services, hours, policies, location — has been invented.

## 2. Reading order

| If you are… | Read, in order |
|---|---|
| The **owner** | [Discovery summary](discovery-summary.md) → [Vision](../01-product/product-vision.md) → [Open questions](open-questions.md) (answer groups A and B) → [Scope](../01-product/scope-and-out-of-scope.md) → [Roadmap](../01-product/roadmap.md) |
| A **developer** | [Discovery summary](discovery-summary.md) → [Architecture overview](../05-architecture/system-overview.md) → [ADR register](../05-architecture/adr/README.md) → [Functional requirements](../02-requirements/functional-requirements.md) → [Repository structure](../10-development/repository-structure.md) → [`HANDOFF.md`](../../HANDOFF.md) |
| A **designer** | [Design principles](../04-design/design-principles.md) → [UI/UX guidelines](../04-design/ui-ux-guidelines.md) → [Page specifications](../04-design/page-specifications.md) → [Journeys](../03-users-and-experience/user-journeys.md) |
| A **reviewer** (security/legal) | [Threat model](../08-security-and-compliance/threat-model.md) → [Privacy](../08-security-and-compliance/privacy-and-data-protection.md) → [Legal considerations](../08-security-and-compliance/legal-and-regulatory-considerations.md) |

## 3. Document map

| Folder | Contents |
|---|---|
| `00-start-here` | This folder: guide, glossary, open questions, summary |
| `01-product` | Vision, overview, business model, goals, scope, roadmap, features, risks; `research/` with market, competitors, problems, opportunities, bibliography |
| `02-requirements` | SRS, functional/non-functional requirements, business rules, constraints and assumptions, acceptance criteria, traceability matrix |
| `03-users-and-experience` | Personas, roles, stories, use cases, journeys, information architecture, navigation |
| `04-design` | Principles, design system, UI/UX guidelines, page specifications, accessibility |
| `05-architecture` | System overview, design, diagrams, technology stack, frontend/backend/integration architecture, **ADRs** |
| `06-database` | Overview, data model, ERD, schema, data dictionary, integrity and migrations |
| `07-api-and-integrations` | API conventions and endpoints, auth, payments, notifications, media, third parties |
| `08-security-and-compliance` | Security, threat model, privacy, payment security, access control, legal |
| `09-testing-and-quality` | Strategy, plan, test types, test cases, quality gates (incl. the 20 launch checks) |
| `10-development` | Repository structure, standards, git workflow, environment, workflow |
| `11-deployment-and-operations` | Deployment, CI/CD, monitoring, backup, incident response |
| `12-maintenance` | Changelog, known issues, technical debt, future improvements |

## 4. Where things stand

- Research is **desk-based** (no owner interview, no customer research). See [research limits](../01-product/research/README.md).
- Almost every decision is **Proposed**. Only the brief's own constraints (monorepo, owner-approved booking) are treated as given.
- The most valuable next step is the **owner conversation**: [open questions](open-questions.md) groups A and B.
