# API Overview

> **Purpose:** What interfaces exist, who may call them, and the rules common to all of them.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed ([ADR-0013](../05-architecture/adr/0013-api-surface-actions-vs-route-handlers.md))
> **Related:** [API conventions](api-conventions.md) · [Endpoints](api-endpoints.md) · [Authentication and authorization](authentication-and-authorization.md)

## 1. Surfaces

| Surface | Caller | Transport | Release |
|---|---|---|---|
| **First-party operations** | The site and admin UI | Next.js Server Actions calling application services | R1 |
| **Webhooks** | Email provider, payment gateway | Route handlers, signature-verified | R1 (email) / R2 (payments) |
| **Scheduled jobs** | Platform scheduler | Route handlers behind a shared secret | R1 |
| **Health** | Uptime monitor | Route handlers (`/api/health`) | R1 |
| **Public REST `/api/v1`** | Future mobile app / integrations | Route handlers, OpenAPI-described | Only when a non-web client is approved |

## 2. Principles

1. **Services first, transports second.** Business logic lives in application services; actions and handlers only parse, authenticate, call and map results.
2. **Everything is a public endpoint.** Server Actions are reachable over HTTP; each one authenticates, authorizes, validates, rate-limits and returns minimal data.
3. **One contract.** Shared Zod schemas validate inputs on client and server; the server is authoritative.
4. **Deny by default; object-level checks** for every record access ([roles](../03-users-and-experience/user-roles-and-permissions.md)).
5. **Idempotent where clients may retry:** create-style operations take an idempotency key.
6. **Honest errors:** typed codes and field errors; no internals leaked.
7. **No open CORS.** First-party only until a client needs it, then an explicit allow-list.
8. **Observability:** every call logs a correlation id, outcome and duration, never personal data.

## 3. Versioning and documentation

No public versioning is needed until `/api/v1` exists. When it does: URL-based major version, additive changes only within a version, deprecation notice and sunset period, OpenAPI document generated from the Zod schemas and checked in CI.

## 4. Alternatives not chosen

GraphQL and tRPC were considered and rejected for R1 (single first-party client; see [ADR-0013](../05-architecture/adr/0013-api-surface-actions-vs-route-handlers.md)). Revisit if a mobile client or partner API is approved.
