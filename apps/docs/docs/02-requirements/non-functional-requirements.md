# Non-Functional Requirements

> **Purpose:** Quality targets that shape architecture and testing. Numbers are **proposed** unless a standard defines them.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Goals and metrics](../01-product/goals-and-success-metrics.md) · [Quality gates](../09-testing-and-quality/quality-gates.md) · [Security overview](../08-security-and-compliance/security-overview.md)

| ID | Attribute | Requirement | Basis / verification |
|---|---|---|---|
| NFR-PERF-001 | Web performance | On mobile (p75): LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | web.dev "good" thresholds ([R](../01-product/research/bibliography.md)); Lighthouse CI + field data |
| NFR-PERF-002 | Payload | Public pages: initial JavaScript ≤ 170 KB gzip; hero image ≤ 200 KB; all images responsive with explicit dimensions | Proposed budget; CI check |
| NFR-PERF-003 | Server | Availability computation ≤ 300 ms p95; common admin reads ≤ 200 ms p95 | Proposed; load test ([performance testing](../09-testing-and-quality/performance-testing.md)) |
| NFR-PERF-004 | Feedback | Any action taking > 400 ms shows progress or optimistic feedback | Doherty threshold ([S40](../01-product/research/bibliography.md)) |
| NFR-AVAIL-001 | Availability | ≥ 99.5% monthly for public site and request endpoint | Proposed; uptime monitor |
| NFR-REC-001 | Recovery | RPO ≤ 24 h (≤ 15 min if managed point-in-time recovery is available); RTO ≤ 4 h | Proposed; restore drill |
| NFR-SEC-001 | Security baseline | OWASP ASVS Level 1 for public surface; Level 2 controls for admin, auth, payments and PII handling | OWASP ASVS ([R](../01-product/research/bibliography.md)); [security overview](../08-security-and-compliance/security-overview.md) |
| NFR-SEC-002 | Patch SLA | Critical framework/dependency advisories patched ≤ 72 h | RISK-07 |
| NFR-PRIV-001 | Privacy | Collect only fields needed for the current step; retention schedule enforced; DPDP duties met from 13 May 2027 | [Privacy](../08-security-and-compliance/privacy-and-data-protection.md) |
| NFR-A11Y-001 | Accessibility | WCAG 2.2 AA; keyboard and screen-reader operable; reduced-motion respected; touch targets ≥ 44 px | [Accessibility](../04-design/accessibility-guidelines.md) |
| NFR-SCAL-001 | Capacity | Planning envelope A-005 (≤ 200 appointments and ≤ 100 orders / month) with 10× headroom without re-architecture | Assumption, not data |
| NFR-MAINT-001 | Maintainability | TypeScript strict; module boundaries enforced by lint; no package without a [justification](../10-development/repository-structure.md) | CI |
| NFR-MAINT-002 | Test focus | Mandatory tests for domain logic (availability, state machine, pricing) and every API/server action; coverage is a signal, not a target | [Testing strategy](../09-testing-and-quality/testing-strategy.md) |
| NFR-OBS-001 | Observability | Structured JSON logs with correlation IDs; error tracking; alerts on pending-request age and failed notifications | [Monitoring](../11-deployment-and-operations/monitoring-and-logging.md) |
| NFR-COMPAT-001 | Compatibility | Last two versions of Chrome, Edge, Firefox, Safari (iOS ≥ 16.4), Samsung Internet; min width 360 px; core flows work without JavaScript where feasible | Playwright matrix |
| NFR-I18N-001 | Localisation | UTF-8; IST; INR with Indian digit grouping; phone numbers in E.164 (+91); strings externalised | FR-PLT-004 |
| NFR-SEO-001 | Search | All [20 launch checks](../09-testing-and-quality/quality-gates.md) pass | Gate |
| NFR-DATA-001 | Integrity | No overlapping active schedule entries; no negative or oversold stock; money never stored as floating point | DB constraints; [data integrity](../06-database/data-integrity-and-migrations.md) |
| NFR-USAB-001 | Usability | A first-time visitor can submit a request in ≤ 4 steps and ≤ 2 minutes on a phone (usability test) | Test with ≥ 5 people |
| NFR-COST-001 | Cost | Monthly fixed run cost within the owner's budget (Q-041); no per-seat licences | [ADR-0012](../05-architecture/adr/0012-hosting-and-environments.md) |
