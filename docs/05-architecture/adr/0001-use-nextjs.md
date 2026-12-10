# ADR-0001: Use Next.js (App Router) with TypeScript

- **Status:** **Accepted** (2026-12-09, as written) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Technology stack](../technology-stack.md) · [Frontend architecture](../frontend-architecture.md)

## Context
The product needs SEO-critical public pages, an interactive request flow, a mobile-first admin and server handlers (webhooks, jobs). The developer prefers Next.js; the brief lists it as a starting point, not a decision (C-009).

## Decision
Use **Next.js App Router** with **TypeScript (strict)** as a single application (see [ADR-0005](0005-single-web-app-with-admin-route-group.md)). Keep business logic in framework-free modules so the framework is replaceable.

## Alternatives considered
| Option | For | Against |
|---|---|---|
| Astro (+ separate admin app) | Excellent for content sites; small JS | Two stacks for site vs admin; more integration glue |
| React Router/Remix | Good forms/data model | Smaller ecosystem for this exact mix; hosting choices similar |
| SvelteKit / Nuxt | Lean, pleasant | Developer skills; smaller component ecosystem for accessible primitives |
| WordPress + WooCommerce + booking plugin | Cheapest, familiar to many owners in India (judgement) | Weak fit for approval workflow and strict integrity; plugin patch burden; limited design control (not evidenced here — judgement) |
| Hosted store + booking SaaS | Fastest | See [business model §4](../../01-product/business-model.md) |

## Consequences
+ One codebase, strong SEO tooling, large ecosystem. − Fast-moving framework with a large server attack surface: a critical RSC remote-code-execution flaw required urgent upgrades and a second round after an incomplete fix ([S38](../../01-product/research/bibliography.md), [S39](../../01-product/research/bibliography.md)). **Mitigation:** patch SLA ≤ 72 h, pinned lockfile, advisory alerts, minimal use of exotic features, authorization in the data layer.

## What could change this
Patch burden proving unsustainable for the owner's budget; hosting constraints; a decision to buy rather than build (Q-070).
