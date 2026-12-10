# ADR-0005: One web application; admin as a route group (optionally on its own hostname)

- **Status:** **Accepted** (2026-12-09, as written) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Access control](../../08-security-and-compliance/access-control.md) · [ADR-0012](0012-hosting-and-environments.md)

## Context
The brief's tree includes `apps/admin` "if justified". The admin has different security needs (MFA, higher privilege, `noindex`) and different UX density, but one user, the same data and the same design system.

## Decision
Build the admin **inside `apps/web`** as the `(admin)` route group with its own layout, middleware/proxy guard **and authorization in the data layer**. Optionally serve it from a separate hostname (e.g. `admin.<domain>`) rewritten to `/admin`, with **host-only cookies and a stricter CSP**, giving most of the isolation of a separate app without a second deployment.

## Alternatives considered
| Option | For | Against |
|---|---|---|
| **A. Route group in one app (recommended)** | One deploy, shared design system/auth/DB access, least config | Shared runtime and dependencies; a framework flaw affects both |
| B. Separate `apps/admin` in the same repo | Stronger isolation; independent releases and WAF rules | Duplicated config, auth setup, deployment; needs `packages/ui`/`auth` earlier |
| C. Third-party admin/CMS | Fast | Poor fit for booking workflow; another system to secure |

## Consequences
+ Smaller scope and cost. − Isolation depends on hostname/cookie scoping and strict authorization; a vulnerability in the public surface is also a vulnerability in the admin runtime — which is why the data layer, not routing, is the enforcement point.

## What could change this (extraction triggers)
A separate admin hosting/WAF policy is required · release cadences diverge · an assistant role or second stylist needs a distinct experience · a security review recommends isolation. Extraction then creates `apps/admin` plus `packages/ui` and `packages/auth`.
