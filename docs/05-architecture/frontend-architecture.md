# Frontend Architecture

> **Purpose:** How the Next.js application is organised and rendered: routes, caching, forms, state, components, SEO and performance.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Framework API names change between majors — confirm against the current Next.js docs at implementation.
> **Related:** [Design system](../04-design/design-system.md) · [Information architecture](../03-users-and-experience/information-architecture.md) · [Backend architecture](backend-architecture.md)

## 1. Route groups

| Group | Contents | Auth | Index |
|---|---|---|---|
| `(site)` | Home, services, work, about, contact, FAQ, policies, shop showcase | none | yes |
| `(book)` | `/book`, `/book/received`, `/manage/[token]` | token for manage | `noindex` |
| `(shop)` *(R2)* | Cart, checkout, order pages | guest token / account | `noindex` |
| `(account)` *(R2)* | Account pages | customer session | `noindex` |
| `(admin)` `/admin/*` | Owner console | owner session + MFA | `noindex`, excluded from sitemap |
| `api/*` | Webhooks, scheduled jobs, health | signature / secret / none | — |

## 2. Rendering and caching strategy

| Page type | Strategy | Freshness |
|---|---|---|
| Home, about, services, service detail, work, FAQ, policies | Static generation with **on-demand, tag-based revalidation** triggered when the owner saves content | Instant after owner edit |
| Shop showcase/product (R1/R2) | Static + revalidate on product/stock change | Stock shown honestly; checkout re-checks |
| Availability data | Dynamic, short server cache (seconds) or none | Never serve a stale "free" slot as confirmed — it is only indicative |
| Request form shell | Static shell; availability fetched on demand | — |
| Manage, account, admin | Dynamic, no shared cache, `Cache-Control: private, no-store` | Always fresh |

Principles: keep the public site cacheable and fast; keep everything personal dynamic and uncached; never put personal data in cached output.

## 3. Data access from the UI

Server Components call **application services** (never Prisma directly). Mutations use **Server Actions** for first-party forms ([ADR-0013](adr/0013-api-surface-actions-vs-route-handlers.md)). Every action authenticates, authorizes, validates with the shared Zod schema and returns a typed result (`ok` | `error{code, fieldErrors}`) — treated as a public endpoint. Pass **DTOs**, never raw database rows, to client components; mark server-only modules with `server-only`.

## 4. Forms

Progressive enhancement: the form works with a server round-trip; JavaScript adds inline validation per [UI/UX guidelines](../04-design/ui-ux-guidelines.md) §4. The request flow keeps step state in the URL or a short-lived server draft so refresh and back do not lose data. Validation schema is shared with the server; the server is authoritative.

## 5. State management

Local component state for local UI; URL for shareable state (filters, step); no global client store at R1. Server state is fetched on the server; client-side caching libraries only where interactivity needs them (e.g. availability picker, admin lists).

## 6. Components

Layers: primitives (Button, Input) → composites (DatePicker, DataList) → patterns (RequestStepper, FilterBar) → pages. Components live in `apps/web/src/components` until a second consumer exists, then move to `packages/ui` ([repository structure](../10-development/repository-structure.md)). Styling via Tailwind with the semantic tokens of the [design system](../04-design/design-system.md). Interaction patterns (forms, feedback, overlays, motion) follow the [UI/UX Implementation Playbook](../04-design/ui-ux-implementation-playbook.md) and the pattern pages listed in its Appendix A.

## 7. Images and fonts

Responsive images with explicit dimensions/aspect ratios, priority only for the LCP image, lazy-loading below the fold, modern formats via the media provider. Fonts self-hosted through the framework font loader with subsetting and display swap; at most two families.

## 8. Analytics and consent

Privacy-friendly, cookieless analytics preferred (Q-065); events from the [taxonomy](../01-product/goals-and-success-metrics.md) contain no personal data. If a non-essential tracker is ever added it loads only after consent and the banner offers Accept and Reject with equal prominence.

## 9. SEO

Metadata API for per-page title/description/canonical/OG; generated `sitemap` and `robots`; JSON-LD from business profile data; branded `not-found`; redirects for renamed slugs. Mapped to the 20 checks in [quality gates](../09-testing-and-quality/quality-gates.md).

## 10. Error and loading UI

`loading`, `error` and `not-found` boundaries per route group; user-facing messages follow the copy rules; errors are reported to monitoring with a correlation ID, never with personal data.

## 11. Security hooks

Nonce-based Content-Security-Policy, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, frame-ancestors; manage/admin pages `noindex`, with no path ever sent in `Referer`; no secrets in `NEXT_PUBLIC_*` variables ([environment variables](../10-development/environment-variables.md)).

**Slice 0 status:** the route groups `(site)`, `(book)` and `(admin)` exist with placeholder pages, `not-found` and `error` boundaries, and all strings in `src/i18n/messages.ts`. Static security headers are set in `next.config.ts`; `/admin` and `/manage` are `no-store`, `no-referrer` and `noindex` (since Slice 2 part 4b `/manage` sends `strict-origin` instead, [KI-35](../12-maintenance/known-issues.md)). The nonce-based CSP is **deferred** ([TD-14](../12-maintenance/technical-debt.md)) because a nonce forces dynamic rendering. The whole development build is `noindex` until the launch checklist removes it. No Tailwind yet ([TD-17](../12-maintenance/technical-debt.md)).

**Slice 1 status:** two read-only pages exist, `/services` (the catalogue by category, with price, duration and what moves the price) and `/book` (a GET form that picks one to three services and an optional start date, then lists the offered start times grouped by date, two weeks at a time). Both are Server Components that call application services through the module indexes; neither imports the database, and the lint rules enforce that. Neither is a Server Action: nothing is written, and a Server Action for a read would add a public endpoint (to authorise, validate and rate-limit) for no benefit; the first Server Action arrives with the guest request in Slice 2. The address of `/book` carries the choice (`?service=a&service=b&from=2027-01-05`), so the result can be bookmarked, shared and reached with the back button, and the form works without JavaScript; the query is parsed with a strict schema and nothing else reaches the database. Both pages call `await connection()` so they render per request and never at build time, when there is no database; that makes them dynamic rather than the static, revalidated pages this document intends for the services page, which waits for the owner's editing screens ([TD-21](../12-maintenance/technical-debt.md)). The availability list is labelled "Available to request" and says that nothing is confirmed until the stylist approves ([BR-BKG-013](../02-requirements/business-rules.md)). There is no JavaScript of our own on these pages. The foundation styles gained semantic tokens, a dark colour set and form-control focus styles ([playbook A.1](../04-design/ui-ux-implementation-playbook.md#a1-foundations-pages-read-for-slice-1-december-2026)).

## 12. i18n and PWA

English only at launch; strings externalised; URL structure allows a locale prefix later. Installable PWA (manifest) for the admin is R3; offline editing is **not** planned.

## 13. Performance budget

LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (p75 mobile); initial JS ≤ 170 KB gzip on public pages; hero image ≤ 200 KB ([NFR](../02-requirements/non-functional-requirements.md)). CI fails on regression (Lighthouse CI).
