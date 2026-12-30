# Security Testing

> **Purpose:** The automated and manual checks that give evidence for the [security requirements](../08-security-and-compliance/security-overview.md).
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Threat model](../08-security-and-compliance/threat-model.md) · [CI/CD](../11-deployment-and-operations/ci-cd.md) · [Test cases TC-SEC](test-cases.md)

## 1. Automated (in CI)

| Check | Tooling (examples) | Frequency |
|---|---|---|
| Static analysis | CodeQL and/or semgrep rules for JS/TS, React and Next.js patterns | Every PR + weekly |
| Dependency vulnerabilities | Package-manager audit + OSV-based scanner; alerts via the code host | Every PR + daily |
| Secret scanning | Push protection + gitleaks in CI | Every push |
| Lockfile integrity | Install with frozen lockfile; fail on drift | Every PR |
| Licence check | Dependency licence report against allow-list | On dependency changes |
| Container/IaC scan | If a Dockerfile/IaC exists | On change |
| DAST baseline | OWASP ZAP baseline against a preview deployment | Per release candidate |
| Header check | Assert CSP/HSTS/etc. in E2E | Every PR (smoke) |

## 2. Authorization matrix (TC-SEC-001)

A generated test enumerates every operation in the [catalogue](../07-api-and-integrations/api-endpoints.md) × role (anonymous, guest token, other guest's token, owner without second factor, owner) × own/other record, asserting allowed/denied and **uniform not-found responses** that do not reveal existence.

## 3. Targeted security tests

| Area | Tests |
|---|---|
| Tokens | Entropy and length; stored hashed; expiry; revocation; uniform errors; no token in `Referer`; GET never changes state |
| Sessions | Cookie flags; rotation; idle/absolute timeout; revoke-all; logout everywhere |
| Server Actions | Unauthenticated call denied; invalid payload rejected; rate limit hit; response contains only DTO fields |
| Input handling | XSS payloads in names/notes render inert; header/CRLF injection in email fields; oversized bodies; unexpected content types |
| Uploads | Spoofed MIME, oversized, wrong count, SVG rejected, EXIF/GPS stripped, private URL expiry |
| Webhooks | Bad signature, replay, stale timestamp, out-of-order (R1 email; R2 payments) |
| Payments (R2) | Tampered amount, reused confirmation, signature mismatch |
| Database | App role cannot alter schema or update `audit_log`; migrator role not used at runtime |
| Logging | Scrub test: seeded PII/secrets never appear in logs or error reports |
| Admin exposure | `noindex`, not in sitemap, no public links, host-only cookies |
| Rate limiting | Burst on submission, token lookup, sign-in |

## 4. Manual and periodic

Pre-launch review of the admin and request flow against the threat model; independent penetration test if budget allows; quarterly access review; after each framework security advisory, a quick regression run and dependency update; annual threat-model refresh.

## 5. Triage

Critical/High findings block release; Medium scheduled with an owner and date; accepted risks recorded in the [risk register](../01-product/risk-register.md).
