# Coding Standards

> **Purpose:** Rules that keep the code consistent, safe and easy to change, whoever (or whatever) writes it.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Applies when implementation starts.
> **Related:** [Architecture design](../05-architecture/architecture-design.md) · [Security overview](../08-security-and-compliance/security-overview.md) · [Git workflow](git-workflow.md)

## 1. Language and tooling

- **TypeScript strict**: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, no implicit `any`; `any` and non-null assertions need a comment.
- **ESLint** (flat config) with TypeScript, React, hooks, `jsx-a11y`, import-boundary and security rules; **formatter** is Prettier or Biome (one only — decide at R1 start). Format and lint run on commit and in CI.
- Node and package-manager versions pinned (`engines`, `packageManager`); lockfile committed.

## 2. Structure and boundaries

Follow module rules ([architecture design](../05-architecture/architecture-design.md)): public `index.ts`, no cross-module internals, dependencies point down, no cycles. Domain code is pure (no I/O, no framework imports). UI never queries the database.

## 3. Data, time and money

Money = integer paise ([ADR-0011](../05-architecture/adr/0011-money-and-time-handling.md)). Instants = UTC; convert at the edges with the one chosen date library; never parse or format dates by hand. No floating point for money; no `Date` arithmetic in local time. Normalise inputs (email lower-case, phone E.164) on write.

## 4. Errors and results

Use typed domain errors and `Result`-style returns at service boundaries; map to HTTP/action results at the edge only. Never swallow errors; never expose internals. Log with a correlation id; no personal data in logs.

## 5. Security coding rules

1. Validate every external input with the shared Zod schema at the boundary; trust nothing from the client (prices, roles, ids for ownership).
2. Authorize in services and data access; deny by default.
3. Every Server Action: authenticate → authorize → validate → rate-limit → act → return a DTO.
4. Parameterised queries only; raw SQL only in repository functions, reviewed.
5. Escape/encode on output; never `dangerouslySetInnerHTML` with user content; sanitise any rich text.
6. Secrets from validated environment variables only; never in code, tests or logs.
7. Do not log tokens, emails or notes. Hash tokens at rest.
8. New dependencies: justify need, check maintenance and licence, prefer the platform or existing deps; installation scripts disabled unless reviewed.

## 6. UI and accessibility

Semantic HTML; accessible primitives; `jsx-a11y` clean; visible focus; no hover-only features; all strings through the i18n layer; copy follows [UI/UX guidelines](../04-design/ui-ux-guidelines.md); no dark patterns.

## 7. Tests and documentation

New behaviour ships with tests at the right level ([testing strategy](../09-testing-and-quality/testing-strategy.md)). Update the relevant document and IDs when behaviour changes. Comments explain *why*, not *what*.

## 8. Reviews

Self-review checklist before every PR: scope matches the story · tests added · no secrets · authorization and validation present · error and empty states · accessibility · docs updated · no unrelated changes. Small PRs. A second pair of eyes (human or an independent review pass) for auth, payments, migrations and anything touching personal data.

## 9. AI-generated code

Held to the same standards. The author remains responsible: read every diff, run the checks, never accept invented business details, never paste secrets or personal data into prompts.
