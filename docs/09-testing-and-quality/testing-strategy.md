# Testing Strategy

> **Purpose:** What is tested, at which level, with what tools, and how tests prove the requirements.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Test plan](test-plan.md) · [Test cases](test-cases.md) · [Quality gates](quality-gates.md) · [SRS §6–7](../02-requirements/software-requirements-specification.md)

## 1. Principles

1. **Risk-based:** most effort where failure costs most — double-booking, lost requests, wrong money, data exposure, admin access.
2. **Right level:** pure domain logic by unit/property tests; database behaviour against **real PostgreSQL**; user journeys end to end; everything else lightly.
3. **Traceable:** FR → AC → TC; no orphan IDs ([quality gates](quality-gates.md)).
4. **Deterministic:** fixed clocks, seeded data, no network to real vendors; flaky tests are fixed or removed within a day.
5. **Shift left:** checks in the developer loop and CI, not at the end.
6. **Tests guard AI-assisted changes:** generated code must pass the same gates; tests are the specification ([development workflow](../10-development/development-workflow.md)).

## 2. Levels and tools

| Level | What | Tools | Where it runs |
|---|---|---|---|
| Unit (+ property) | Availability engine, state machine, pricing/money, validators, token logic | Vitest, fast-check | Local + CI, milliseconds |
| Component | Accessible behaviour of forms, pickers, dialogs | React Testing Library (+ jest-dom, axe) | Local + CI |
| Integration | Repositories, transactions, constraints, concurrency, outbox/jobs, webhooks, migrations | Vitest + real PostgreSQL (containers/compose), Mailpit | CI |
| End-to-end | Critical journeys at mobile and desktop viewports; accessibility; email visible | Playwright (+ axe) | CI against a built app |
| Non-functional | Performance, security, accessibility audits | Lighthouse CI, k6 (small), ZAP baseline, CodeQL/semgrep, gitleaks, dependency scanners | CI / pre-release |
| Manual | Screen readers, 200% zoom, real devices, exploratory | Checklist | Before launch |

**In place since 2026-12-30 (Slice 2 part 4b):** component tests with React Testing Library and axe-core in jsdom (no jest-dom), and Playwright end-to-end tests with axe-core in light and dark, in Chromium only for now ([TD-28](../12-maintenance/technical-debt.md)). The request form, confirmation and manage pages are covered.

## 3. What not to test

Framework internals; third-party SDK behaviour (use adapter contract tests with fakes); pixel-perfect visuals except a few brand-critical components; coverage-percentage targets (coverage is a signal, not a goal).

## 4. Test data

Builders/factories for entities; a clearly fake development seed; no production data ever; time via an injected clock; unique data per test run for E2E.

## 5. Environments

Local (Docker Compose: PostgreSQL + Mailpit) · CI (ephemeral services) · preview deployments for manual review and DAST · production smoke tests after deploy ([deployment guide](../11-deployment-and-operations/deployment-guide.md)).

## 6. Defect policy

Severity: **Critical** (data loss/exposure, double-booking, payment error, admin bypass) blocks release; **High** (core flow broken, major a11y failure); **Medium**; **Low**. Every escaped defect gets a regression test.

## 7. Definition of done for a feature

Acceptance criteria met · tests at the right levels added and passing · accessibility checked · security checklist items considered · docs and IDs updated · no new lint/type errors.
