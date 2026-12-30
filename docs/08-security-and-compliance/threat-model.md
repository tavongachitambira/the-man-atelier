# Threat Model

> **Purpose:** Identify what can go wrong, where, and what stops it. STRIDE per component plus business-logic abuse cases.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed; review on every change to trust boundaries
> **Related:** [Security overview](security-overview.md) · [Architecture diagrams](../05-architecture/architecture-diagrams.md) · [Risk register](../01-product/risk-register.md)

## 1. Assets and actors

**Assets:** owner account and sessions · calendar integrity · customer PII and consultation answers · reference photos · tokens · payment/order data (R2) · secrets · brand reputation.
**Actors:** anonymous visitor · malicious guest/bot · holder of a leaked manage link · competitor/griefer · compromised third party/dependency · curious insider (developer) · opportunistic attacker scanning for admin or known framework CVEs.

## 2. Data-flow and trust boundaries

```mermaid
flowchart LR
  subgraph Internet[Untrusted]
    V[Visitor / bot]
    L[Link holder]
    OWN[Owner device]
  end
  subgraph App[Application trust zone]
    PUB[Public + request flow]
    MAN[Manage by token]
    ADM[Admin]
    HND[Webhook / job handlers]
  end
  subgraph Data[Data zone]
    DB[(PostgreSQL)]
  end
  subgraph Vendors[Third parties]
    EM[Email]
    MED[Media/CDN]
    PAY[Payments R2]
  end
  V --> PUB
  L --> MAN
  OWN --> ADM
  PUB --> DB
  MAN --> DB
  ADM --> DB
  HND --> DB
  EM -.webhook.-> HND
  PAY -.webhook.-> HND
  PUB --> MED
  ADM --> MED
```

## 3. STRIDE by component

| Component | Spoofing | Tampering | Repudiation | Info disclosure | DoS | Elevation | Key controls |
|---|---|---|---|---|---|---|---|
| Request form | Fake identity/email | Altered prices/duration in payload | Customer denies request | Slot/PII leakage via errors | Bot floods, slot hoarding | — | Server-side recompute, rate limits, bot challenge, caps, uniform errors (SEC-006, SEC-007, SEC-008) |
| Manage link | Guess/steal token | Cancel someone else's booking | "I never cancelled" | Token in referrer/logs/history | Token brute force | — | 128-bit hashed tokens, no path in `Referer`, scanner-safe POST, notify on change, audit (SEC-004/005) |
| Admin | Credential stuffing, phishing | Unauthorised approve/refund | Owner denies action | Customer data exposure | Lockout of owner | Role escalation | Passkey/TOTP, session policy, re-auth, audit, deny-by-default (SEC-001, SEC-002, SEC-003, SEC-017) |
| Database | — | Direct tampering | Audit edit | Backup leak | Resource exhaustion | App role abuse | Separate roles, insert-only audit, encrypted backups, constraints (SEC-009, SEC-016, SEC-021) |
| Jobs/handlers | Forged job calls | Duplicate runs | — | Secret leak | Slow jobs block | — | Shared secret, idempotency, time bounds |
| Webhooks | Forged events | Replayed/reordered events | Disputed payments | Payload in logs | Flood | — | Signature on raw body, dedupe, tolerance (SEC-011) |
| Media | Malicious file | Metadata/polyglot files | — | **GPS/EXIF and faces in customer photos**, guessable URLs | Large uploads | — | Signed presets, limits, EXIF strip, private expiring URLs (SEC-012) |
| Email | Spoofed sender | Header injection via form fields | — | PII in mail | Spam from our domain | — | SPF/DKIM/DMARC, template escaping, no raw user HTML |
| Build/supply chain | Typosquatted/compromised package | Malicious update | — | Secret exfiltration in CI | — | CI token abuse | Lockfile, release-age delay, review, pinned actions, least-privilege CI (SEC-019/020) |
| Framework | — | Exploit of RSC/framework flaw | — | Source/code exposure | DoS | **Remote code execution** | Patch SLA, minimal exposed surface, WAF/host protections, monitoring ([S38](../01-product/research/bibliography.md), [S39](../01-product/research/bibliography.md)) |

## 4. Business-logic abuse cases

| ID | Abuse | Impact | Mitigation |
|---|---|---|---|
| AB-01 | Flood the calendar with fake requests to hide real ones | Owner overload, lost bookings | Rate limits, caps, bot challenge, contact verification badge, sort/filter tools |
| AB-02 | Request many overlapping times to "block" competitors | None to the calendar (requests don't block) | BR-BKG-001 removes the incentive |
| AB-03 | Enumerate customers via manage-link or availability responses | Privacy breach | Uniform responses; availability reveals no identities |
| AB-04 | Use a victim's email to receive emails | Harassment/spam | Per-email limits; ack emails minimal; unverified badge |
| AB-05 | Tamper with price/amount (R2) | Revenue loss | Server-side totals, signature verification |
| AB-06 | Hoard stock with abandoned carts (R2) | Lost sales | Reservation only at payment start, short TTL |
| AB-07 | Replay a payment confirmation (R2) | Free goods | Verified webhook + event dedupe + status checks |
| AB-08 | Upload illegal or abusive images as "reference photos" | Legal/reputational | Owner-only viewing, limits, delete/report path, retention |
| AB-09 | Forwarded manage link used to cancel | Lost slot | Email on every change; owner can restore; short validity after appointment |
| AB-10 | Phish the owner with a fake "approve request" email | Account takeover | Passkey (phishing-resistant); alert emails carry no sign-in links |

## 5. Residual risks and review

Accepted: indicative availability can be stale (labelled); a determined spammer with many emails can still add noise (filters, challenge, rate limits). Review the model at each release gate, after any incident, and when adding a vendor or surface.
