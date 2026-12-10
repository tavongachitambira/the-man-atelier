# Navigation Structure

> **Purpose:** Specify navigation for the public site and the admin so users always know where they are and what to do next.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Labels are working text.
> **Related:** [Information architecture](information-architecture.md) · [UI/UX guidelines](../04-design/ui-ux-guidelines.md)

## 1. Public site

| Element | Desktop | Mobile |
|---|---|---|
| Primary nav | Services · Work · About · Shop · Contact; **Request appointment** as the single filled button | Compact menu in a full-height sheet; request button always reachable |
| Sticky CTA | — (header button suffices) | Bottom bar with **Request appointment**; hidden on the request flow, never covers the cookie notice or content ([20 checks](../09-testing-and-quality/quality-gates.md)) |
| Breadcrumbs | Services/Shop detail pages | Same, single line, truncated safely |
| Footer | Business name, address, hours, contact, policy links, grievance contact, social links | Stacked |
| Active state | Visible indicator + `aria-current` | Same |
| Shop (R1) | Shown if the owner enables the showcase | Same |

Rules: ≤ 6 top-level items; labels are nouns people use; no mega-menus; no hover-only content; focus order follows reading order.

## 2. Request flow (stepper)

Steps: **Service → Time → Details → Review**. Shows progress, preserves data backward, validates on blur and on step change, shows policy and reply window on *Review*, ends on a confirmation page with its own URL (`/book/received`) so analytics can count conversions.

## 3. Admin

| Context | Pattern |
|---|---|
| Mobile (default) | Bottom tabs: **Inbox · Calendar · Services · More** (More: portfolio, customers, settings, audit; R2 adds Orders, Products) |
| Desktop | Persistent sidebar with the same groups; list-detail layout for the inbox |
| Request decision | Detail page with sticky **Approve / Reject / Propose** actions |
| Destructive actions | Separated, explicit consequences, re-authentication for erasure/refund |
| Notifications | Inline status for local feedback; toasts for brief confirmations; banner for conflicts; never toast-only for errors |

## 4. Manage page (guest)

Single column: status, details, allowed actions, policy summary, contact path. No site chrome beyond a minimal header. `noindex`.
