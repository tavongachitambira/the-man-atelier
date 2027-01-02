# Authentication and Authorization

> **Purpose:** Identities, credentials, tokens, sessions and authorization enforcement — the security-critical design for the owner, guests and (R2) customers.
> **Status:** Draft v0.1 · 2026-12-07 · The owner login's library and terms are **Accepted** ([ADR-0007](../05-architecture/adr/0007-authentication-strategy.md), 2027-01-02); the rest is proposed. OWASP cheat sheets are named as references and **not re-fetched**.
> **Related:** [Roles](../03-users-and-experience/user-roles-and-permissions.md) · [Access control](../08-security-and-compliance/access-control.md) · [Threat model](../08-security-and-compliance/threat-model.md)

## 1. Identity types

| Identity | Mechanism | Strength needed | Release |
|---|---|---|---|
| **Owner** | Passkey (WebAuthn) as primary; TOTP fallback; recovery codes. No passwords unless the spike requires them | Highest; second factor mandatory | R1 |
| **Guest requester** | **Capability token** in a manage link, scoped to one appointment | Possession of an unguessable token | R1 |
| **Order guest** | Capability token for one order | Same | R2 |
| **Customer account** | Email magic link or one-time code (scanner-safe), optional | Medium | R2 |
| **System/jobs** | Shared secret (and optional IP allow-list) | Secret rotation | R1 |

Phone-number OTP by SMS is **not planned**: sender-registration and cost overhead in India were not verified; email-based flows and, later, WhatsApp-based codes can be evaluated in R3.

## 2. Capability tokens (manage and order links)

- Generated with a CSPRNG, ≥ 128 bits (256 recommended), URL-safe; **only a hash is stored**; the raw token appears only in the emailed link.
- Scoped to one record; expires (e.g. 30 days after the appointment ends), revocable, regenerated on request via email.
- Lookup is rate-limited per token and per IP; responses for unknown/expired/other tokens are **identical** (no enumeration).
- Pages with a token in the address never put it in a `Referer` header (`/manage` sends `strict-origin`, because a `no-referrer` page cannot post its form without JavaScript), send `X-Robots-Tag: noindex`, and avoid third-party scripts.
- **Scanner-safe:** a `GET` shows a page; state changes need a `POST` (corporate mail scanners prefetch links).
- A leaked link allows only the actions valid for that appointment; no PII beyond what the guest already supplied; cancellation/reschedule notify the email on record.

## 3. Owner authentication and sessions

1. Sign-in: passkey, or TOTP + a first factor chosen by the spike; generic errors; rate limits and progressive delays; lockout without revealing account existence.
2. Sessions: opaque server-side session ids in `HttpOnly; Secure; SameSite=Lax` cookies (`__Host-` prefix where possible); rotate on login and privilege change; **idle timeout (e.g. 30 min on sensitive pages) and absolute timeout (e.g. 12 h)** — values proposed; revoke all sessions on demand.
3. **Re-authentication** for erasure, refunds, settings that alter security, and credential changes.
4. Recovery: single-use recovery codes stored offline by the owner; a documented, identity-verified recovery procedure for the developer (break-glass), logged and rare ([incident response](../11-deployment-and-operations/incident-response.md)). Owner lockout is a real risk for a one-person business.
5. Bootstrap: the owner account is created by a one-time command/seed during deployment with forced credential enrolment; there is **no public sign-up route**.
6. All auth events (success, failure, factor changes, recovery) are logged and visible in the audit log.

## 4. Passwords (only if the chosen design requires them)

Argon2id with recommended parameters; length-based policy, no composition rules; check against known-breached passwords; allow paste and password managers; no security questions. Prefer avoiding passwords entirely.

## 5. Authorization

- A single policy layer: `authorize(actor, action, resource)`; **deny by default**.
- Enforced in **application services and data access**, not only in routing/middleware, so a bypass of one layer does not expose data ([S38](../01-product/research/bibliography.md), [S39](../01-product/research/bibliography.md) illustrate framework-level flaws).
- Object-level checks on every "own" record; resource ids from clients are never trusted for ownership.
- Role and permission data is never accepted from client input.
- Authorization tests form an **IDOR matrix** (each endpoint × each role × own/other record) run in CI ([security testing](../09-testing-and-quality/security-testing.md)).

## 6. Abuse protections

Rate limits per IP/contact/token; bot challenge on public forms; caps on open requests; uniform responses to prevent enumeration; alerts on spikes in failed sign-ins and token lookups.

## 7. Accessibility of authentication

No cognitive tests; paste allowed; passkeys reduce memory load; timeouts explained and extendable ([accessibility](../04-design/accessibility-guidelines.md)).

## Implementation notes (Slice 2, part 3, 2026-12-26)

- **Manage link use case.** `getManagedAppointment(token)` in the `booking` module hashes the token, finds the row and returns the request (reference, status, times, services, estimate; no identifiers and no contact details). A malformed, unknown, expired or revoked token gets one identical `not-found` answer and changes nothing. A working token records `last_used_at`, and the first open of a request sets `contact_verified_at` (BR-BKG-005) by a conditional update, so it happens once. Because it changes state it must run from a `POST` (a Server Action), never while rendering a `GET`.
- **Rate limits.** `consumeRateLimit` in `platform` is a token bucket in PostgreSQL (one atomic refill-and-spend per call; a refusal spends nothing). The booking limits are in `RATE_LIMIT_RULES` (per IP and per contact for submission, per IP and per token for the link): engineering defaults, not business facts. The Server Actions enforce them (part 3b): the address limit is spent first, before validation, then the contact or link limit, then the use case.
- **The manage page** is `/manage/[token]`: its `GET` is the same for every token and reads nothing; the button's `POST` (a Server Action, which also works without JavaScript) shows the request. Next.js refuses a cross-origin `POST`. Checked over HTTP on 2026-12-27.
