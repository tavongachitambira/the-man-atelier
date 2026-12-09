# Software Requirements Specification (SRS)

> **Purpose:** Top-level specification: scope, context, interfaces, quality attributes and how requirements trace. Detailed requirements live in the linked documents (no duplication).
> **Status:** Draft v0.1 · 2026-12-07 · Proposed (IEEE 29148-style, trimmed for a small product)
> **Related:** [Functional](functional-requirements.md) · [Non-functional](non-functional-requirements.md) · [Business rules](business-rules.md) · [Constraints and assumptions](constraints-and-assumptions.md) · [Acceptance criteria](acceptance-criteria.md)

## 1. Introduction

**Product:** a web platform for an independent hairstyling business: brand site, approval-based appointment requests, owner admin, product showcase (R1) and commerce (R2). **Audience:** owner, developer(s), designer, reviewers. **Out of scope:** see [scope](../01-product/scope-and-out-of-scope.md).

## 2. Overall description

| Item | Description |
|---|---|
| Users | Visitors/guests, customers, the owner ([roles](../03-users-and-experience/user-roles-and-permissions.md)) |
| Operating environment | Modern mobile and desktop browsers; server side per [architecture](../05-architecture/system-overview.md) |
| Design constraints | [Constraints](constraints-and-assumptions.md) C-001–C-009 |
| Assumptions | [A-001–A-013](constraints-and-assumptions.md) |
| Time zone and currency | IST; INR; money as integer paise ([ADR-0011](../05-architecture/adr/0011-money-and-time-handling.md)) |

## 3. System context

```mermaid
flowchart TB
  subgraph Actors
    G[Guest / customer]
    O[Owner]
  end
  subgraph Platform
    WEB[Public site + request flow]
    ADM[Owner admin]
    JOBS[Background jobs: expiry, reminders, outbox]
  end
  G --> WEB
  O --> ADM
  WEB --> DB[(PostgreSQL)]
  ADM --> DB
  JOBS --> DB
  JOBS --> EM[Email provider]
  WEB --> MEDIA[Media storage]
  WEB -. R2 .-> PAY[Payment gateway]
```

## 4. External interfaces

| Interface | Direction | Release | Spec |
|---|---|---|---|
| Browser (HTTPS) | users ↔ platform | R1 | [Frontend architecture](../05-architecture/frontend-architecture.md) |
| Email provider API/SMTP | platform → provider; delivery webhooks in | R1 | [Notifications](../07-api-and-integrations/notification-integration.md) |
| Media storage/CDN | platform ↔ provider (signed uploads) | R1 | [Media](../07-api-and-integrations/media-storage.md) |
| Payment gateway (Razorpay or alternative) | platform ↔ gateway; webhooks in | R2 | [Payments](../07-api-and-integrations/payment-integration.md) |
| WhatsApp | click-to-chat links (R1); Business API (R3) | R1/R3 | Notifications |
| Analytics, error monitoring | platform → provider | R1 | [Monitoring](../11-deployment-and-operations/monitoring-and-logging.md) |

## 5. Specific requirements — where to find them

| Area | Document | ID range |
|---|---|---|
| Functions | [Functional requirements](functional-requirements.md) | `FR-<area>-nnn` |
| Qualities | [Non-functional requirements](non-functional-requirements.md) | `NFR-<attr>-nnn` |
| Domain rules | [Business rules](business-rules.md) | `BR-<area>-nnn` |
| Security | [Security overview](../08-security-and-compliance/security-overview.md) | `SEC-nnn` |
| Data | [Data model](../06-database/data-model.md) | — |

## 6. Traceability model

`Problem (P/B)` → `Feature (F)` → `Requirement (FR/NFR/BR)` → `User story (US)` / `Use case (UC)` → `Acceptance criterion (AC)` → `Test case (TC)`. Every R1 *Must* feature has at least one FR, one AC and one TC; the [traceability matrix](traceability-matrix.md) is generated from the tables and the [quality gates](../09-testing-and-quality/quality-gates.md) (G-TRACE, enforced by `tooling/docs-check`) fail if any R1 requirement lacks a criterion, a test case or (for Must) a story.

## 7. Verification approach

Per [testing strategy](../09-testing-and-quality/testing-strategy.md): unit (pure domain logic), integration (real PostgreSQL), end-to-end (Playwright on mobile and desktop viewports), plus accessibility, performance and security checks.

## 8. Open issues

All TBD items are in the [open questions register](../00-start-here/open-questions.md). Requirements that depend on them state the default in use and carry the `Q-` ID.
