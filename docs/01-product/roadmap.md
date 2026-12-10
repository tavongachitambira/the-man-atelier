# Roadmap, Prioritisation and Dependencies

> **Purpose:** Sequence the work realistically, explain the prioritisation method, and expose dependencies and gates.
> **Status:** Draft v0.1 · 2026-12-07 · Sizes are **planning estimates** (judgement, ±50%), not commitments; no dates until Q-060 is answered
> **Related:** [Scope](scope-and-out-of-scope.md) · [Feature list](feature-list.md) · [Risk register](risk-register.md)

## 1. Prioritisation method and why

- **MoSCoW for release scoping** — the owner is a single decision-maker; Must/Should/Could/Won't is easy to discuss and fits a small team.
- **Value ÷ cost-to-carry ratio** ([opportunity evaluation](research/opportunity-evaluation.md) §1) only to order items *within* a tier. **RICE is not used for scoring** because Reach needs measured traffic that does not exist yet; revisit after R1 baseline.
- **Gates** replace dates: a release starts when its inputs (owner answers, content, accounts) are ready, not when a calendar says so.

## 2. Phases

```mermaid
flowchart LR
  R0[R0 Foundation<br/>owner answers, content plan,<br/>ADR sign-off, repo scaffold] --> R1[R1 MVP<br/>brand site + approval booking<br/>+ owner essentials]
  R1 --> G1{{Gate G1<br/>2-4 weeks live,<br/>baseline metrics}}
  G1 --> R2[R2 Commerce<br/>reserve/checkout, orders,<br/>inventory, accounts]
  R1 --> R3[R3 Engagement<br/>reviews, reminders+,<br/>WhatsApp API, deposits?]
  R2 --> R4[R4 Advanced<br/>auto-approve, loyalty?,<br/>AI drafting, multi-stylist]
  R3 --> R4
```

| Phase | Scope | Size (1 experienced dev, AI-assisted) | Exit criteria |
|---|---|---|---|
| **R0 Foundation** | Owner questionnaire (groups A–B of [open questions](../00-start-here/open-questions.md)); content plan; sign off ADRs 0001–0006; decide hosting; create monorepo shell | 1–2 weeks elapsed, mostly waiting on inputs | P0 questions answered; ADRs accepted; content inventory agreed |
| **R1 MVP** | See [scope](scope-and-out-of-scope.md) §1 | **L** (≈ 8–12 weeks focused) | All Must features pass [acceptance criteria](../02-requirements/acceptance-criteria.md); [launch gates](../09-testing-and-quality/quality-gates.md) green; owner can run a day unaided |
| **Gate G1** | Operate R1 for 2–4 weeks | — | Baselines for M-01–M-09; decision on R2 vs R3 order |
| **R2 Commerce** | Reserve for pickup → cart, guest checkout, Razorpay, shipping/pickup, orders, inventory with batch/expiry, returns, optional accounts, data-rights self-service | **L** (≈ 6–10 weeks) | Owner's answers Q-030–Q-036 and Q-040 in hand; fulfilment dry-run done; compliance checklist ([legal](../08-security-and-compliance/legal-and-regulatory-considerations.md)) reviewed |
| **R3 Engagement** | Verified reviews, rebooking nudges, WhatsApp API (if justified), deposits (if wanted), promotions (prior-price rule), service finder, PWA push | **M** (≈ 6–8 weeks) | Metric-led: each item must address a measured gap |
| **R4 Advanced** | Trusted-client auto-approve, loyalty/gift cards (after regulatory research), AI owner drafting, waitlist, multi-stylist readiness work | **M–XL**, open-ended | Triggers in [future improvements](../12-maintenance/future-improvements.md) |

R2 and R3 can swap if the baseline shows no-shows or reviews matter more than product sales.

### 2.1 Build sequencing (R1 implementation)

R1 is built in **vertical slices**: each slice ends with something that works end to end and can be demonstrated, instead of finishing the whole backend before any screen exists.

Rules:

1. **Server-side logic first within each slice**, in this order: schema → domain code and tests → application service → Server Action → thin UI. There is no separate "backend phase".
2. **The public brand site comes last.** It depends on the brand, photography and copy that do not exist yet (Q-001, Q-006, Q-052); earlier slices use plain, unbranded UI.
3. **If work ever runs in parallel**, agree the Zod schemas (`packages/validators`) and the service signatures first; they are the contract between whoever builds each side.
4. **Every slice ends at a stable checkpoint:** lint, types, tests and build pass, documents and `HANDOFF.md` are updated, and `main` stays green once CI exists.

| Slice | What exists afterwards | Notes |
|---|---|---|
| **0 Walking skeleton** | Monorepo shell, database with the overlap constraint proven by a concurrency test, `/api/health`, CI, supply-chain settings | Only `apps/web`, `packages/database` and `packages/validators` ([repository structure](../10-development/repository-structure.md)) |
| **1 Services and availability** | Service catalogue and the availability engine | Pure availability code first |
| **2 Guest request** | A guest submits a request, gets a status/manage link and an acknowledgement email | Idempotent submission; email through the outbox ([ADR-0010](../05-architecture/adr/0010-notifications-outbox-and-channels.md)) |
| **3 Owner inbox** | Owner approves, rejects or counter-offers; conflicts and audit trail; usable on a phone | Approval is one transaction ([ADR-0006](../05-architecture/adr/0006-owner-approved-booking-model.md)); needs the authentication decision ([ADR-0007](../05-architecture/adr/0007-authentication-strategy.md)) |
| **4 Expiry, reminders, alerts** | Requests expire; reminders and owner alerts | Jobs as in [backend architecture §3](../05-architecture/backend-architecture.md) |
| **5 Public brand site and launch checklist** | Brand pages and the launch checklist | Needs brand, photos and copy; see [quality gates](../09-testing-and-quality/quality-gates.md) |

## 3. Regulatory clocks that affect sequencing

| Date | Effect |
|---|---|
| 1 Jan 2027 | E-commerce amendment rules apply — **R2 will launch under them** (prior-price display, dark-pattern self-audit/certificate, best-before date). Secondary-source finding; verify ([S27](research/bibliography.md)) |
| 13 May 2027 | Core DPDP duties apply — **R1 should launch compliant if it launches after this date, and is cheaper to build compliant anyway** ([S18](research/bibliography.md)) |

## 4. Dependencies

| Dependency | Needed for | Owner | Risk if late |
|---|---|---|---|
| Brand name, domain, legal entity (Q-001, Q-002, Q-005) | Design, legal pages, DNS, email | Owner | Blocks design system and launch |
| **Photography and copy (Q-006, Q-052)** | Every public page | Owner | **The usual critical path** — a polished site with no real photos does not convert |
| Service catalogue and policies (Q-010, Q-022) | Booking rules, policy pages | Owner | Cannot configure or test |
| Hosting/payment/email accounts | Deploy, R2, notifications | Owner + dev | Delays go-live |
| Razorpay KYC (Q-040) | R2 | Owner | Blocks checkout |
| Fulfilment decision (Q-032) | R2 | Owner | Blocks shipping scope |

## 5. Implementation risks (top five; full list in [risk register](risk-register.md))

RISK-01 approval latency loses requests · RISK-02 content not ready · RISK-03 e-commerce scope creep · RISK-05 compliance misunderstanding · RISK-08 single-developer capacity.

## 6. Principle

Launch a useful, reliable R1 and learn from it. Do not carry R2–R4 ideas into R1 "while we are there".
