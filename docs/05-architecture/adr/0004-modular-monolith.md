# ADR-0004: Modular monolith

- **Status:** **Accepted** (2026-12-09, as written) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Architecture design](../architecture-design.md) · [microservices.io](https://microservices.io/articles/index.html) [S44](../../01-product/research/bibliography.md)

## Context
One owner, one developer, low volume (A-005). The brief says prefer a modular monolith unless research gives a strong reason otherwise. None was found.

## Decision
One deployable application organised into modules with enforced boundaries (public `index.ts`, no cross-module table access, dependencies point down, cross-module reactions through domain events).

## Alternatives considered
| Option | Verdict | Reason |
|---|---|---|
| Microservices | Rejected | Distributed-systems cost (deployment, observability, data consistency) with no scale or team-size driver |
| Function-per-feature serverless | Rejected | Fragmented code and transactions; harder local development |
| Layered monolith without module boundaries | Rejected | Entangles booking, commerce and notifications; hard to extract later |

## Consequences
+ Simple operations, real transactions, fast refactoring. − Boundaries rely on lint/CI checks and discipline.

## What could change this
Evidence-based triggers only: jobs exceeding platform limits (extract a worker), independent scaling needs, a second team. Extraction method: strangler fig behind the existing module API.
