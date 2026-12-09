# End-to-End Testing

> **Purpose:** Prove the critical journeys work in a real browser at real viewport sizes, including accessibility and email.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Testing strategy](testing-strategy.md) · [User journeys](../03-users-and-experience/user-journeys.md) · [Test cases](test-cases.md)

## 1. Tool and matrix

**Playwright** against a built production-mode app with seeded fake data and Mailpit. Projects: mobile Chromium (360×640 and a mid-size phone), mobile WebKit (iOS-like), desktop Chromium, desktop Firefox for smoke. Slow-network profile for the request flow.

## 2. Critical journeys (R1)

| # | Journey | Highlights |
|---|---|---|
| E-01 | Visitor → service page → request → confirmation page | Keyboard-only variant; stale-slot variant; validation errors; upload failure path |
| E-02 | Owner signs in (virtual authenticator) → approves → customer email received (Mailpit) with calendar file | Mobile viewport |
| E-03 | Owner rejects with alternatives → customer accepts via link | Taken-slot variant |
| E-04 | Customer cancels before and after cut-off; reschedules | Linked request behaviour |
| E-05 | Request expires → customer email → rebook link | Time controlled by the test clock |
| E-06 | Owner creates a block that conflicts with an approved appointment → warning | — |
| E-07 | Portfolio publish blocked without consent | Admin form |
| E-08 | Erasure request fulfilment | Re-authentication step |
| E-09 | Public pages: titles, descriptions, OG, robots, sitemap, 404, no horizontal scroll at 320/360/768/1280 | Mirrors the 20 checks |
| R2 | Guest checkout with sandbox payment; failed payment retry; duplicate webhook; last-unit race | Added in R2 |

## 3. Accessibility in E2E

axe scan on key pages and steps; keyboard-only completion of E-01 and E-02; focus-visible assertions; reduced-motion emulation; 200% zoom run for the request flow. Manual screen-reader pass remains ([accessibility §3](../04-design/accessibility-guidelines.md)).

## 4. Authentication in tests

Use the browser's **virtual authenticator** to exercise passkey flows; for speed, most admin tests start from a programmatically created, MFA-satisfied session fixture; one test covers the real sign-in.

## 5. Data and isolation

Each test creates unique data through builders/APIs, never depends on order, and cleans up or uses a fresh database per worker. Dates are relative to a controlled clock.

## 6. Reliability policy

No fixed sleeps; use web-first assertions; traces and screenshots on failure; a flaky test is quarantined with an issue and fixed within a day; retries only in CI and reported.
