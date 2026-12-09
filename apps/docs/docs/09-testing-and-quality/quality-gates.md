# Quality Gates

> **Purpose:** The checks that must pass before code merges, before a release candidate, and before launch — including **The 20 Checks** for a "real" site, adapted to India.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Testing strategy](testing-strategy.md) · [CI/CD](../11-deployment-and-operations/ci-cd.md) · [Legal considerations](../08-security-and-compliance/legal-and-regulatory-considerations.md)

## 1. Gate levels

| Gate | When | Checks |
|---|---|---|
| **G-PR** | Every pull request | Format/lint, type check, unit + component tests, integration tests, E2E smoke, dependency and secret scans, docs link/ID check (`tooling/docs-check`), no new accessibility lint errors |
| **G-RC** | Release candidate | Full E2E matrix, Lighthouse budgets, axe, DAST baseline, authorization matrix, migrations from previous release, restore drill (first release), performance checks |
| **G-LAUNCH** | Before go-live | All 20 checks below, owner acceptance on a real phone, monitoring/alerts verified, backups verified, professional review items done, rollback plan confirmed |
| **G-TRACE** | Continuous (enforced by `tooling/docs-check`; matrix in [traceability-matrix](../02-requirements/traceability-matrix.md)) | Every R1 requirement has an acceptance criterion and a test case, every R1 Must requirement a user story, every R1 Must feature an FR (or is marked *process*), every AC has a TC; each ADR/`Q-`/ID referenced exists; links and anchors resolve |

## 2. The 20 Checks (supplied guide [S42](../01-product/research/bibliography.md)), mapped

| # | Check | Requirement / test | Automation | India note |
|---|---|---|---|---|
| 1 | Meta title per page | FR-PUB-008 · TC-PUB-001 | E2E script | — |
| 2 | Meta description per page | FR-PUB-008 · TC-PUB-001 | E2E script | — |
| 3 | Open Graph image | FR-PUB-008 · TC-PUB-002 | E2E; manual share test on WhatsApp | Link previews on WhatsApp matter locally |
| 4 | `robots.txt` | FR-PUB-009 · TC-PUB-003 | E2E | Must not contain a blanket `Disallow: /` |
| 5 | `sitemap.xml` | FR-PUB-009 · TC-PUB-003 | E2E; submit in Search Console | — |
| 6 | Alt text on every image | FR-PUB-004 · TC-PUB-009 | axe + admin requires alt | — |
| 7 | Analytics installed | F-PLT-01 · event smoke test | E2E | Prefer cookieless (Q-065) |
| 8 | Custom domain with SSL | [ADR-0012](../05-architecture/adr/0012-hosting-and-environments.md) · deployment guide | Post-deploy script (HTTP→HTTPS, HSTS) | Domain registrar choice is the owner's |
| 9 | Favicon set | Design system | Manual + E2E presence | — |
| 10 | Custom 404 | FR-PUB-010 · TC-PUB-004 | E2E | — |
| 11 | Real contact address | FR-LEG-005 · TC-LEG-004 | E2E | Business name, address, **grievance contact**, GSTIN if registered; UK company-number rule not applicable by default |
| 12 | Privacy policy page | FR-PUB-007, FR-LEG-001 | E2E link check | Aligned to DPDP notice |
| 13 | Terms page | FR-PUB-007 | E2E link check | Add shipping/returns in R2 |
| 14 | Cookie banner | FR-LEG-004 · TC-LEG-003 | E2E | No Indian cookie-banner mandate was found; DPDP governs personal data; cookieless analytics avoids a banner; any tracker → equal Accept/Reject |
| 15 | CTA above the fold | FR-PUB-001 · TC-PUB-007 | E2E at 360×640 | — |
| 16 | Mobile breakpoints | NFR-COMPAT-001 · TC-PUB-008 | E2E at 320/360/768/1280 | — |
| 17 | Sticky mobile CTA | [Navigation §1](../03-users-and-experience/navigation-structure.md) | E2E: persists on scroll, never covers consent notice or content | — |
| 18 | Loading states | [UI guidelines §5](../04-design/ui-ux-guidelines.md) | Component + E2E (button disabled while pending) | — |
| 19 | Form error states | AC-BKG-03 · TC-BKG-004 | E2E | — |
| 20 | Thank-you page with its own URL | PG-08 `/book/received` · TC-BKG-001 | E2E | URL enables conversion counting |

## 3. Project rule block for AI-assisted work

The supplied guide recommends pasting its checklist into the assistant's rules file. The adapted block lives in [`CLAUDE.md`](../../CLAUDE.md) and says: *before calling a site finished, check each item and list anything missing*.

## 4. Manual launch checklist (owner + developer)

Real phone walkthrough of request → approval → email → manage link → cancel · WhatsApp link preview looks right · Google Business Profile and Search Console set up and sitemap submitted · policies reviewed · photography and copy final · analytics shows a live visit · backups and alerts verified · rollback rehearsed.
