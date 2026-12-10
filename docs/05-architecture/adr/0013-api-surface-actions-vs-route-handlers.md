# ADR-0013: API surface — Server Actions for first-party forms, route handlers for webhooks, jobs and external clients

- **Status:** **Accepted** (2026-12-09, as written) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [API overview](../../07-api-and-integrations/api-overview.md) · [API conventions](../../07-api-and-integrations/api-conventions.md) · [Security overview](../../08-security-and-compliance/security-overview.md)

## Context
One first-party web client in R1; webhooks and scheduled calls need stable HTTP endpoints; a mobile app or integrations may come later.

## Decision
- **Server Actions** for first-party mutations (request submit, owner actions), calling the same application services as everything else.
- **Route handlers** for: payment/email webhooks, scheduled job triggers, health checks, and a **versioned `/api/v1` REST surface added only when a non-web client is approved**.
- **Shared Zod validators** are the contract.
- **Security stance:** every Server Action is a **public HTTP endpoint**. Each one authenticates, authorizes, validates, rate-limits and returns minimal data; actions live in dedicated server-only files; no secrets captured in closures; framework Origin checks plus `SameSite` cookies for CSRF, with allowed origins configured if a proxy sits in front; create-style actions take idempotency keys.

## Alternatives considered
| Option | Verdict | Reason |
|---|---|---|
| GraphQL (Apollo) | Not for R1 | One first-party client and no third-party consumers; adds schema/resolver layers, N+1 and query-cost risks |
| tRPC | Not for R1 | Couples to TypeScript clients; Server Actions already cover first-party calls |
| REST everywhere | Not for R1 | More boilerplate for forms; adopt `/api/v1` when a second client exists |

## Consequences
Less code now; a clean path to REST because logic lives in application services, not in transports.

## What could change this
A mobile app or partner integration (add `packages/api`, OpenAPI), or a team preference after the spike.
