# Test Plan

> **Purpose:** Scope, approach, entry/exit criteria and responsibilities for testing each release.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Testing strategy](testing-strategy.md) · [Roadmap](../01-product/roadmap.md) · [Quality gates](quality-gates.md)

## 1. Scope by release

| Release | In scope | Notes |
|---|---|---|
| R1 | All R1 Must/Should FR with AC-BKG, AC-ADM, AC-NTF, AC-LEG, AC-PUB, AC-PLT; NFR performance, accessibility, security baseline; 20 launch checks | Full regression on every release candidate |
| R2 | AC-COM, payments sandbox, inventory concurrency, reconciliation, returns, accounts | Adds payment-security tests |
| R3+ | Per feature, driven by metrics | — |

## 2. Approach

Automated suites run in CI on every pull request (lint, types, unit, integration, E2E smoke). A fuller E2E and non-functional run happens on release candidates. Manual accessibility and exploratory sessions precede launch. The owner performs **acceptance testing on a real phone** against acceptance criteria and walks through a full day of requests.

## 3. Entry and exit criteria

| Gate | Entry | Exit |
|---|---|---|
| Feature complete | Code merged to main behind flags where needed | All AC for the feature pass; no open Critical/High |
| Release candidate | Preview/staging build of main | Full suite green; performance budgets met; zero critical a11y; security scans triaged; restore drill done (first release); the 20 checks pass |
| Launch | RC approved by owner | Smoke tests on production pass; monitoring and alerts verified; rollback plan confirmed |

## 4. Roles

Developer: writes and runs automated tests, security scans, restore drill. Owner: acceptance testing, content review, policy sign-off. (Solo-developer reality: self-review uses the checklists in [quality gates](quality-gates.md); an independent review of security-critical code is recommended.)

## 5. Test environments and data

See [strategy §5](testing-strategy.md). Email via Mailpit; payments via sandbox (R2); media via provider test folder or fake adapter.

## 6. Risks to testing

Concurrency tests are the hardest to make reliable → use real PostgreSQL and explicit barriers · passkey flows are tricky to automate → use Playwright's virtual authenticator support and keep a manual pass · real-device behaviour (iOS Safari) needs manual checks.

## 7. Reporting

CI summary on every PR; per-release test report (pass/fail by AC, open defects, budgets) stored in `HANDOFF.md`/release notes.
