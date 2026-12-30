# API Conventions

> **Purpose:** Consistent rules for HTTP handlers (and the shape of action results), so every endpoint behaves the same way.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. RFC 9457 and OWASP API Security Top 10 are referenced standards, **not re-fetched** ([bibliography §G](../01-product/research/bibliography.md)).
> **Related:** [API overview](api-overview.md) · [Security overview](../08-security-and-compliance/security-overview.md)

| Topic | Convention |
|---|---|
| Paths | Lower-case, kebab-case, plural nouns: `/api/v1/appointments/{id}`; actions as sub-resources: `/appointments/{id}/approve` |
| Methods and status | `GET` read (200); `POST` create (201) or action (200/202); `PATCH` partial update; `DELETE` (204). 400 validation · 401 unauthenticated · 403 forbidden · 404 not found (also used to avoid revealing existence) · 409 conflict · 410 expired token · 422 semantic error · 429 rate limited · 503 unavailable |
| Errors (handlers) | **RFC 9457 problem details**: `type`, `title`, `status`, `detail`, `instance` plus `code` and `errors[{field,message}]`; `Content-Type: application/problem+json` |
| Errors (actions) | Typed result: `{ ok: true, data }` or `{ ok: false, code, message, fieldErrors? }`; same codes as above |
| Identifiers | Opaque ids; public tokens are random ≥ 128 bits; never sequential in URLs |
| Dates and times | ISO 8601 with offset (`2027-02-14T10:30:00+05:30`) in responses; UTC accepted; date-only fields as `YYYY-MM-DD` |
| Money | `{ "amountPaise": 129900, "currency": "INR" }`; never decimals or floats |
| Pagination | Cursor-based (`limit`, `cursor`), stable ordering; default 25, max 100 |
| Filtering/sorting | Explicit allow-listed query parameters; unknown parameters rejected |
| Idempotency | `Idempotency-Key` header (handlers) or `idempotencyKey` field (actions) on create-style calls; same key + same payload returns the original result; same key + different payload is 422 |
| Rate limiting | Per IP and per principal; `429` with `Retry-After`; limits documented per operation |
| Correlation | Accept/return `X-Request-Id`; propagate to logs and error tracking |
| Content | JSON in/out; reject unexpected content types; body size limits (small for JSON, larger only on upload endpoints) |
| Caching | Personal and admin responses `Cache-Control: private, no-store`; public content cacheable with tag-based revalidation |
| Validation | Schema-validate every input at the edge; strip unknown fields; normalise (trim, lower-case email, E.164 phone) |
| Output | Return only fields the caller needs (DTOs); never raw rows; never secrets or token hashes |
| Security headers | Per [frontend architecture §11](../05-architecture/frontend-architecture.md) |
| Webhooks | Per [integration architecture §3](../05-architecture/integration-architecture.md): signature on raw body, dedupe by event id, 2xx fast |
| Deprecation | Announce, support both for a defined period, remove in the next major version |

## Implementation notes (Slice 2, part 3b, 2026-12-27)

A Server Action returns `{ ok: true, data }` or `{ ok: false, code, message, … }` (`src/lib/action-result.ts`). Codes in use: `RATE_LIMITED` (429, with `retryAfterSeconds`), `VALIDATION` (400, with `fieldErrors`), `UNPROCESSABLE` (422, with `reason`: `slot-unavailable` with `unavailableIndexes`, `request-limit-reached`, `services-unavailable`, `idempotency-conflict`), `UNAVAILABLE` (503) and `NOT_FOUND` (404). The handlers in `booking` return codes and facts; the words are in the message catalogue. Unexpected errors are not caught into a result: the error boundary shows them.

**The request form is the one exception** (`submitRequestAction`, `src/lib/request-form.ts`). A refused submission returns the form's own state (the code, a message per field, and what was typed, so nothing is lost with or without JavaScript), and a success redirects to `/book/received`. It also catches an unexpected error into that state, because the error boundary would throw the typed form away; it logs `booking.submit_failed` with the error's name only.
