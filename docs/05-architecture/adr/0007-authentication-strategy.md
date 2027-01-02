# ADR-0007: Authentication strategy

- **Status:** **Accepted** for the owner login (developer, 2027-01-02, on the terms under *Decision*) · **Date:** 2026-12-07 · **Deciders:** developer; the customer-account policy (Q-063, R2) stays with the owner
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

## Decision
**Better Auth, for the owner login only**, on these terms (accepted 2027-01-02):

1. **Passkey first; password plus authenticator code (TOTP), with recovery codes, as the fallback.** A passkey sign-in counts as both factors only when it proves user verification (fingerprint or PIN); without it, it is refused.
2. **No public sign-up.** A command creates the owner account. Only the `twoFactor` and `passkey` feature plugins (plus the framework's cookie adapter for Next.js); only the HTTP endpoints in use are exposed.
3. **Sessions:** `__Host-` cookie, `HttpOnly; Secure; SameSite=Lax`, no cookie cache, an idle timeout and an absolute maximum lifetime (30 minutes and 12 hours, the proposed values of the [authentication design](../../07-api-and-integrations/authentication-and-authorization.md#3-owner-authentication-and-sessions)).
4. **`better-auth` and `@better-auth/passkey` pinned exactly** (1.7.32 at acceptance); a fix touching sign-in or sessions is applied within 72 hours ([SEC-019](../../08-security-and-compliance/security-overview.md)).
5. **Customer accounts (R2) are not decided here.** The magic-link plugin is not used as shipped.
6. **Slice 3 starts by running what the spike could not:** a passkey sign-in (including refusal without user verification), the Prisma adapter end to end, and session renewal with two-factor on. If one fails, it comes back to the developer before more is built.

## Spike criteria (set before the decision)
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
## Spike outcome (2026-12-12)

> Written before the decision, which is recorded above. This is what a time-boxed spike found. The code is throwaway: local branch `spike/adr-0007-auth`, never merged.

**Method.** Better Auth 1.7.29 (the newest release at least 7 days old) with `@better-auth/passkey` 1.7.29, using the `pg` adapter against real PostgreSQL 18.7 and driving the library through its web-standard `handler` and server API. Two scripts, about fifteen experiments. **Not exercised:** a passkey ceremony (no authenticator in the sandbox), the Prisma adapter end to end, and session rotation when 2FA is enabled.

| # | Criterion | Result | Evidence and conditions |
|---|---|---|---|
| 1 | Passkey and TOTP for the owner; recovery codes; enforced second factor | **Partly verified** | TOTP: enrolment works, a wrong code is rejected (401), a right code is accepted. With 2FA on, sign-in returns `twoFactorRedirect`, clears the session cookies and sets a 10-minute `two_factor` cookie, so **no session exists until the code is verified**. The TOTP secret and the 10 backup codes are not stored in plain text; each backup code works once. Passkey: registration and authentication options are generated (challenge, `rp.id`, `userVerification` configurable) but **no ceremony was run**. Enforcing *enrolment* is not a library flag: the app must keep the console closed until `twoFactorEnabled`. Decide whether a passkey sign-in counts as the second factor (by design it does not prompt for TOTP). |
| 2 | Scanner-safe, single-use, short-lived, hashed magic link | **Fails as shipped; passes with changes** | A plain GET of the emailed link consumes the token and issues a session (exactly what a mail scanner does), and the token is stored in plain text by default. With `storeToken: 'hashed'` the token is not in the database; a used token is refused the second time; expiry is configurable (`expiresIn`, set to 5 minutes; expiry itself was not timed). Requesting a link returns the same 200 for any address (no enumeration). Scanner safety needs our own confirm page: e-mail a link to an app page, consume the token with a POST that calls `auth.api.magicLinkVerify` server-side (verified), and block `GET /api/auth/magic-link/verify` in the route handler. |
| 3 | Cookies, rotation, timeouts, revocation | **Passes with configuration; one gap** | `HttpOnly; Secure; SameSite=Lax; Path=/`. By default the library adds `__Secure-` even in front of a custom `__Host-` name, which defeats the prefix; a real `__Host-` cookie works with `useSecureCookies: false`, a custom name and an explicit `secure` attribute (verified). Each sign-in issues a new token. `list-sessions` works, and `change-password` with `revokeOtherSessions` ended the other session. The idle timeout is the sliding `expiresIn`/`updateAge`; **no absolute-lifetime option exists** (custom check on `createdAt`). |
| 4 | Prisma, module rules, rate-limit and audit hooks | **Passes (Prisma not exercised)** | `better-auth/adapters/prisma` exists and its peer range includes Prisma 7. Built-in rate limiting returned 429 from the fourth attempt in 10 seconds (several instances need shared storage). `databaseHooks` and `hooks.after` fired for every call (audit hooks). It would live in the `identity` module; the library needs a catch-all route handler (`/api/auth/*`), an integration-style exception to [ADR-0013](0013-api-surface-actions-vs-route-handlers.md), so expose only the endpoints in use. |
| 5 | Maintenance health | **Active, with a heavy advisory record** | 250 releases, 30 in the last 90 days, npm provenance, `SECURITY.md`, MIT, one npm maintainer on the core package. **18 advisories were published in 2026: 4 critical, 11 high.** Eleven are in OAuth, OIDC, SSO, API-key or device plugins we would not use. Those that touch our use: a **critical two-factor bypass through `session.cookieCache`** (fixed 1.4.9), a high pre-account-hijacking issue in magic-link and e-mail-OTP sign-in (fixed 1.6.22), a critical one where OAuth state acted as a magic link (needs OAuth; fixed 1.7.7), a high IPv6 rate-limit bypass (fixed 1.4.17) and a base-path denial of service (fixed 1.4.2). Auth.js v4's last release was 145 days ago, consistent with this ADR. |
| 6 | No enumeration; accessible authentication | **Passes with configuration** | Wrong password and unknown e-mail both return 401 `INVALID_EMAIL_OR_PASSWORD` in about the same time. Sign-up with an existing e-mail returns a distinguishable 422, closed by `emailAndPassword.disableSignUp: true` (400; the owner is provisioned out of band). The library adds no CAPTCHA or cognitive test; our forms must allow paste and `autocomplete="one-time-code"`. |

**Reading of the result.** With configuration, Better Auth can meet criteria 1–4 and 6 for the owner login. The open question is criterion 5: the library had a serious advisory every few weeks this year, including a second-factor bypass in a feature (`cookieCache`) we would not enable. That is a cost of the dependency rather than a reason to reject it, but it makes the patch SLA ([SEC-019](../../08-security-and-compliance/security-overview.md)) and a minimal plugin set essential.

**Recommendation put to the developer (accepted with the terms above):**
1. Use Better Auth for the **owner** in Slice 3 with the smallest surface: password as the first factor with sign-up disabled, plus `twoFactor` and `passkey`; no OAuth, OIDC, organization, admin or API-key plugins; do not enable `session.cookieCache`; expose only the endpoints in use; add the enrolment gate, an absolute session lifetime and the `__Host-` cookie configuration; pin the version, watch advisories and upgrade within 72 hours for anything touching sign-in or sessions.
2. Do **not** adopt the magic-link plugin for R2 customers as shipped. Reuse the app's capability-token design (hashed, single-use, confirm page plus POST), or use the plugin only behind the app-owned confirm page with hashed storage. Revisit when the customer-account policy (Q-063) is known.
3. Run the missing checks at the start of Slice 3: a passkey ceremony in a browser or with a virtual authenticator, the Prisma adapter end to end, and session rotation when 2FA is enabled.
4. If the advisory record is judged unacceptable, the fallback is custom primitives (a vetted WebAuthn library, TOTP and database sessions): more code to own, which this ADR already lists as the risk of that option.
