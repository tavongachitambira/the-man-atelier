# Discovery Summary — Findings and Recommendations

> **Purpose:** The consolidated answer to the discovery brief: what was found, what is recommended, what is still unknown. Detail lives in the linked documents.
> **Status:** Draft v0.1 · 2026-12-07 · Desk-based research; no owner or customer input yet
> **Related:** [Start here](README.md) · [Open questions](open-questions.md) · [Known issues](../12-maintenance/known-issues.md)

## 1–2. Documentation structure and documents

```
the-man-atelier/
├── docs/
│   ├── 00-start-here/
│   │   ├── README.md
│   │   ├── discovery-summary.md
│   │   ├── documentation-guide.md
│   │   ├── open-questions.md
│   │   └── project-glossary.md
│   ├── 01-product/
│   │   ├── research/
│   │   │   ├── README.md
│   │   │   ├── bibliography.md
│   │   │   ├── business-problems.md
│   │   │   ├── competitor-analysis.md
│   │   │   ├── customer-problems.md
│   │   │   ├── market-landscape.md
│   │   │   └── opportunity-evaluation.md
│   │   ├── business-model.md
│   │   ├── feature-list.md
│   │   ├── goals-and-success-metrics.md
│   │   ├── product-overview.md
│   │   ├── product-vision.md
│   │   ├── risk-register.md
│   │   ├── roadmap.md
│   │   └── scope-and-out-of-scope.md
│   ├── 02-requirements/
│   │   ├── acceptance-criteria.md
│   │   ├── business-rules.md
│   │   ├── constraints-and-assumptions.md
│   │   ├── functional-requirements.md
│   │   ├── non-functional-requirements.md
│   │   ├── software-requirements-specification.md
│   │   └── traceability-matrix.md
│   ├── 03-users-and-experience/
│   │   ├── information-architecture.md
│   │   ├── navigation-structure.md
│   │   ├── use-cases.md
│   │   ├── user-journeys.md
│   │   ├── user-personas.md
│   │   ├── user-roles-and-permissions.md
│   │   └── user-stories.md
│   ├── 04-design/
│   │   ├── accessibility-guidelines.md
│   │   ├── design-principles.md
│   │   ├── design-system.md
│   │   ├── page-specifications.md
│   │   └── ui-ux-guidelines.md
│   ├── 05-architecture/
│   │   ├── adr/
│   │   │   ├── 0001-use-nextjs.md
│   │   │   ├── 0002-use-postgresql-and-prisma.md
│   │   │   ├── 0003-monorepo-pnpm-turborepo.md
│   │   │   ├── 0004-modular-monolith.md
│   │   │   ├── 0005-single-web-app-with-admin-route-group.md
│   │   │   ├── 0006-owner-approved-booking-model.md
│   │   │   ├── 0007-authentication-strategy.md
│   │   │   ├── 0008-payments-razorpay-and-phasing.md
│   │   │   ├── 0009-media-storage-and-delivery.md
│   │   │   ├── 0010-notifications-outbox-and-channels.md
│   │   │   ├── 0011-money-and-time-handling.md
│   │   │   ├── 0012-hosting-and-environments.md
│   │   │   ├── 0013-api-surface-actions-vs-route-handlers.md
│   │   │   └── README.md
│   │   ├── architecture-design.md
│   │   ├── architecture-diagrams.md
│   │   ├── backend-architecture.md
│   │   ├── frontend-architecture.md
│   │   ├── integration-architecture.md
│   │   ├── system-overview.md
│   │   └── technology-stack.md
│   ├── 06-database/
│   │   ├── data-dictionary.md
│   │   ├── data-integrity-and-migrations.md
│   │   ├── data-model.md
│   │   ├── database-overview.md
│   │   ├── database-schema.md
│   │   └── entity-relationship-diagram.md
│   ├── 07-api-and-integrations/
│   │   ├── api-conventions.md
│   │   ├── api-endpoints.md
│   │   ├── api-overview.md
│   │   ├── authentication-and-authorization.md
│   │   ├── media-storage.md
│   │   ├── notification-integration.md
│   │   ├── payment-integration.md
│   │   └── third-party-services.md
│   ├── 08-security-and-compliance/
│   │   ├── access-control.md
│   │   ├── legal-and-regulatory-considerations.md
│   │   ├── payment-security.md
│   │   ├── privacy-and-data-protection.md
│   │   ├── security-overview.md
│   │   └── threat-model.md
│   ├── 09-testing-and-quality/
│   │   ├── end-to-end-testing.md
│   │   ├── integration-testing.md
│   │   ├── performance-testing.md
│   │   ├── quality-gates.md
│   │   ├── security-testing.md
│   │   ├── test-cases.md
│   │   ├── test-plan.md
│   │   ├── testing-strategy.md
│   │   └── unit-testing.md
│   ├── 10-development/
│   │   ├── coding-standards.md
│   │   ├── development-workflow.md
│   │   ├── environment-setup.md
│   │   ├── environment-variables.md
│   │   ├── git-workflow.md
│   │   └── repository-structure.md
│   ├── 11-deployment-and-operations/
│   │   ├── backup-and-recovery.md
│   │   ├── ci-cd.md
│   │   ├── deployment-architecture.md
│   │   ├── deployment-guide.md
│   │   ├── incident-response.md
│   │   └── monitoring-and-logging.md
│   └── 12-maintenance/
│       ├── changelog.md
│       ├── future-improvements.md
│       ├── known-issues.md
│       └── technical-debt.md
├── tooling/
│   └── docs-check/
│       └── check-docs.mjs
├── .gitignore
├── CLAUDE.md
├── HANDOFF.md
├── LICENSE
└── README.md
```

**Documents created:** every file above under `docs/` (105 Markdown files including this one and the generated matrix), plus `README.md`, `CLAUDE.md`, `HANDOFF.md`, `.gitignore` and `tooling/docs-check/check-docs.mjs`. Beyond the supplied tree, `01-product/research/` (7 files), `risk-register.md`, `discovery-summary.md` and `traceability-matrix.md` were added; no supplied file was dropped.

## 3. Market and competitor research summary

- **India is UPI-first** (86.7% of payment transactions by volume per the RBI's H1-2026 report; 24.72 bn UPI transactions in Nov 2026). Gateway fees still apply to UPI (Razorpay standard 2% + GST) — [market landscape](../01-product/research/market-landscape.md), [S15–S17, S13–S14](../01-product/research/bibliography.md).
- **Regulation is tightening exactly at launch time:** dark-pattern guidelines are being enforced (nine platforms penalised in Aug 2026); e-commerce amendments apply from 1 Jan 2027 (secondary source); core DPDP duties from 13 May 2027.
- **Global booking platforms monetise via subscription + new-client commission + card fees** (reported 20% Fresha, 35% Treatwell — vendor-reported, not India). India-first salon tools start around ₹799/month. A custom build is therefore justified by **brand, approval workflow, one system for services + products and data ownership — not by price** ([competitor analysis](../01-product/research/competitor-analysis.md)).
- Independent stylist sites are mostly builder sites with embedded booking widgets and a small curated shop (secondary evidence).
- **Limits:** desk research only; competitor sites not audited first-hand; many figures vendor-reported ([research limits](../01-product/research/README.md)).

## 4. Customer problems

16 documented ([register](../01-product/research/customer-problems.md)). **Externally evidenced:** surprise costs (P-01), unclear deposit/payment terms as a regulatory risk (P-09), forced accounts and long checkout (P-12), unclear delivery/returns duties (P-13), manipulative UI (P-16). **Plausible, needs validation:** the rest, including the approval-specific **waiting without feedback (P-05)** — the biggest structural risk.

## 5. Business problems

14 documented ([register](../01-product/research/business-problems.md)): manual scheduling, conflicts, slow replies while working, customer tracking, no-shows, consistent pricing, product/stock/orders, compliance load, and **fulfilment, which software cannot fix (B-14)**.

## 6. Recommended positioning

An **integrated, brand-led platform**: portfolio-first, converting through approval-based appointment requests, extended by a curated shop that grows from "reserve for pickup" to full checkout ([vision](../01-product/product-vision.md)). Alternatives (brochure site, booking tool only, store only) evaluated and rejected as the lead.

## 7. Features and priorities

82 features with MoSCoW and release ([feature list](../01-product/feature-list.md)); ordering inside tiers by a value ÷ cost-to-carry ratio ([opportunities](../01-product/research/opportunity-evaluation.md)). Rejected: customer chatbot, face-shape recommender; deferred: loyalty, referrals, gift cards.

## 8. MVP definition (R1)

Brand site, guest appointment requests with consultation and indicative availability, status/manage links, owner admin (decide, calendar, availability, services, content, customers, audit), email notifications and reminders, product **showcase** without cart, SEO/analytics/legal/consent basics, monitoring and backups ([scope](../01-product/scope-and-out-of-scope.md)).

## 9. Roadmap

R0 foundation → **R1 MVP** → gate (2–4 weeks live) → **R2 commerce** and **R3 engagement** (order set by baseline) → R4 advanced. Gates, not dates; sizes are ±50% estimates ([roadmap](../01-product/roadmap.md)).

## 10. Design direction

"Editorial boutique" public site (photography-led, strong type, whitespace, purposeful motion) and "operational clarity" mobile-first admin; no brand identity chosen without the owner; honesty checklist based on India's dark-pattern guidelines ([principles](../04-design/design-principles.md), [UI/UX](../04-design/ui-ux-guidelines.md)).

## 11. Monorepo and architecture

pnpm + Turborepo monorepo with **`apps/web`, `packages/database`, `packages/validators`** only; admin is a route group; other candidate packages deferred or rejected by a justification test with extraction triggers. **Modular monolith**, transactional outbox, adapters for vendors ([system overview](../05-architecture/system-overview.md), [repository structure](../10-development/repository-structure.md)).

## 12. ADR register

13 ADRs: **Accepted** only where the brief stated a constraint (monorepo; owner-approval rule). **Proposed:** 0001, 0002, 0004, 0005, 0008, 0010, 0011, 0013 and the mechanism of 0003/0006. **Needs evaluation:** 0007 (auth — Auth.js is in maintenance mode), 0009 (media), 0012 (hosting) ([register](../05-architecture/adr/README.md)).

## 13. Database design

PostgreSQL; ~30 R1 tables; a single `schedule_entry` table with a **database exclusion constraint** makes double-booking impossible; snapshots on line items; integer paise; UTC storage; classification and retention proposals ([schema](../06-database/database-schema.md), [integrity](../06-database/data-integrity-and-migrations.md)).

## 14. Testing and quality

Risk-based: property tests for the availability engine, real-PostgreSQL integration tests including concurrent approvals, Playwright journeys on mobile viewports with accessibility checks, security tests (authorization matrix, tokens, webhooks), and **the 20 launch checks mapped to tests** ([strategy](../09-testing-and-quality/testing-strategy.md), [gates](../09-testing-and-quality/quality-gates.md)).

## 15. Security and compliance

25 numbered security requirements; admin passkey/TOTP; authorization in the data layer; capability tokens; verified webhooks; private customer photos with EXIF stripping; 72 h patch SLA (the React Server Components RCE of Dec 2025 is the cautionary tale); DPDP-by-design incl. children's data ([security](../08-security-and-compliance/security-overview.md), [privacy](../08-security-and-compliance/privacy-and-data-protection.md), [legal](../08-security-and-compliance/legal-and-regulatory-considerations.md)).

## 16. Business questions needing the owner (P0 first)

Brand name (Q-001) · legal form/GST (Q-002) · location and services model (Q-003) · photography and client consents (Q-006, Q-052) · repo licence/visibility (Q-007) · build-vs-buy rationale (Q-070) · service catalogue and price variation (Q-010, Q-011) · scheduling rules (Q-012, Q-015) · **approval speed and expiry (Q-020, Q-021)** · cancellation policy (Q-022) · children (Q-014) · budget (Q-041) · who operates the admin and on what device (Q-042) · delivery capacity (Q-060). Full list: [open questions](open-questions.md).

## 17. Technical decisions needing evaluation

Auth library spike (ADR-0007) · Prisma + exclusion-constraint + concurrency spike (ADR-0002/0006) · hosting, database host, scheduler (ADR-0012) · media provider and private delivery (ADR-0009) · email provider (ADR-0010) · current framework/ORM majors and advisories ([technology stack](../05-architecture/technology-stack.md)).

## 18. Risks and assumptions

Top risks: approval latency (RISK-01), content not ready (RISK-02), e-commerce scope creep (RISK-03), compliance misreading (RISK-05), admin takeover (RISK-06), dependency vulnerabilities (RISK-07), single-developer capacity (RISK-08) — [register](../01-product/risk-register.md). Key assumptions: India-based, one stylist/chair, phone-first customers and owner, volumes ≤ 200 appointments/100 orders a month (planning envelope, not data) — [assumptions](../02-requirements/constraints-and-assumptions.md).

## 19. Recommended next steps before development

1. **Owner conversation** on [open questions](open-questions.md) groups A and B (and a short customer poll).
2. **Decide build vs buy** (Q-070) with the findings in [business model §4](../01-product/business-model.md).
3. **Professional review** of privacy/consent wording, children's data, GST and (before R2) e-commerce duties.
4. **Sign off ADRs** 0001–0006, 0011, 0013; run the **four spikes** (auth, Prisma constraint, hosting, media).
5. **Content plan:** photography, consents, copy, services and prices.
6. **Hands-on competitor audit** on a phone (6–8 local sites).
7. Then start R0/R1 implementation under the [commit/handoff protocol](../10-development/git-workflow.md).
