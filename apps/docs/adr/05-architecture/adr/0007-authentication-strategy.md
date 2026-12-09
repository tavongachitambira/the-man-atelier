# ADR-0007: Authentication strategy

- **Status:** **Needs evaluation** · **Date:** 2026-12-07 · **Deciders:** developer (spike), owner (accounts policy)
- **Related:** [Authentication and authorization](../../07-api-and-integrations/authentication-and-authorization.md) · [Access control](../../08-security-and-compliance/access-control.md)

## Context
R1 has **one** authenticated user (the owner, high value, used on a phone) and **guests** who act through capability tokens. R2 adds optional customer accounts. The brief names "Auth.js or alternatives". Evidence: Auth.js is now maintained by the Better Auth team, with new projects steered to Better Auth ([S36](../../01-product/research/bibliography.md), [S37](../../01-product/research/bibliography.md)).

## Options
| Option | For | Against / unknown |
|---|---|---|
| **Better Auth** (leading candidate) | Positioned as the successor; plugins for passkeys, TOTP, magic link, email OTP (verify); Prisma adapter | Younger library — review release cadence, advisories, maintainers |
| Auth.js | Familiar | Maintenance mode for new work ([S36](../../01-product/research/bibliography.md)) |
| Hosted (e.g. Clerk) | Fast, MFA built in | Cost, lock-in, data residency; overkill for one user |
| Custom on vetted primitives (WebAuthn + TOTP libraries, DB sessions) | Minimal surface; full control | Easy to get subtly wrong; ongoing security ownership |

## Decision (provisional)
Run a **time-boxed spike** on Better Auth with these pass/fail criteria, then record the decision:
1. Passkey **and** TOTP for the owner; recovery codes; enforced second factor.
2. Magic link/OTP for R2 customers that is **scanner-safe** (link opens a confirm page; a POST consumes the token) and single-use, short-lived, hashed at rest.
3. Session cookies `HttpOnly; Secure; SameSite=Lax`, `__Host-` prefix where possible; rotation on login/privilege change; idle and absolute timeouts; revocation.
4. Works with Prisma and the module rules; rate-limit hooks; audit hooks.
5. Maintenance health: recent releases, responsive security process.
6. No account enumeration; accessible authentication (no cognitive tests).

**Not part of the auth library:** the *manage-link* and *order-link* tokens. These are app-level **capability tokens**: ≥ 128-bit random, stored hashed, scoped to one record, expiring, revocable, with rate-limited lookup.

## Consequences
Deferring the choice costs little because only the owner login exists in R1. The decision is needed before R1 build starts.

## What could change this
Spike failure on criteria 1–3 → custom primitives or hosted option; owner policy on customer accounts (Q-063).
