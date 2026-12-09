# Performance Testing

> **Purpose:** Keep the site fast on mobile networks and the booking path responsive under modest, realistic load.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Targets come from [NFR](../02-requirements/non-functional-requirements.md); Core Web Vitals thresholds are web.dev standards ([R](../01-product/research/bibliography.md)).
> **Related:** [Testing strategy](testing-strategy.md) · [Frontend architecture §13](../05-architecture/frontend-architecture.md)

## 1. Front end

| Check | Tool | Gate |
|---|---|---|
| Lighthouse (mobile profile) on home, service, request, portfolio, product | Lighthouse CI | Performance, accessibility and SEO budgets; fail on regression |
| JS and image budgets | Build output analysis | Initial JS ≤ 170 KB gzip; hero ≤ 200 KB (NFR-PERF-002) |
| Layout shift | Lighthouse + Playwright trace | CLS ≤ 0.1 |
| Field data | Real-user Core Web Vitals after launch | LCP ≤ 2.5 s, INP ≤ 200 ms at p75 mobile |
| Throttled run | Playwright with CPU/network throttling | Request flow completes; no blocking spinners > 400 ms without feedback |

## 2. Back end

| Scenario | Method | Target |
|---|---|---|
| Availability computation | Benchmark with a busy calendar and many entries | ≤ 300 ms p95 |
| Request submission burst | k6: e.g. 20–50 concurrent submissions from distinct sources | No errors beyond intended rate-limit responses; DB stays healthy |
| Contention | k6/integration: concurrent approvals | Exactly-one-success invariant holds under load |
| Admin lists | Query plans (`EXPLAIN`) on seeded larger data | Indexes used; ≤ 200 ms p95 |
| Jobs | Run with 10× expected rows | Finish within their window |

Sizing reference A-005 (≤ 200 appointments, ≤ 100 orders per month): tests use 10× headroom, **not** internet-scale numbers.

## 3. Practices

Run against production-like builds, never dev mode · warm and cold caches · record results per release · treat budget regressions as defects · re-check after adding images, fonts or third-party scripts (each needs justification).
