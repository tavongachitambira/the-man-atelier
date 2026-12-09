# Architecture Diagrams

> **Purpose:** The key diagrams in one place (Mermaid, renders on GitHub). Keep them small; update with the design.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [System overview](system-overview.md) · [Architecture design](architecture-design.md) · [Business rules (appointment states)](../02-requirements/business-rules.md)

## 1. Containers (C4 level 2)

```mermaid
flowchart TB
  U[Guest / customer<br/>browser] -->|HTTPS| WEB
  O[Owner<br/>phone browser / installed PWA later] -->|HTTPS + MFA| WEB
  subgraph WEB[apps/web - Next.js modular monolith]
    PUB[Public + request flow<br/>route groups]
    ADM[Admin route group]
    API[Route handlers: webhooks, jobs, health]
    SVC[Application services + domain]
  end
  PUB --> SVC
  ADM --> SVC
  API --> SVC
  SVC --> DB[(PostgreSQL)]
  SVC --> MED[Media storage / CDN]
  SVC --> EM[Email provider]
  SVC -.R2.-> PAY[Payment gateway]
  SCH[Platform scheduler] -->|authenticated cron calls| API
  PAY -.signed webhooks.-> API
  EM -.delivery webhooks.-> API
```

## 2. Modules and allowed dependencies

```mermaid
flowchart BT
  platform --- identity
  catalog[catalog-services] --> scheduling
  scheduling --> booking
  customers --> booking
  catalog --> content
  media --> content
  booking -. events .-> notifications
  commerce -. events .-> notifications
  catalog --> commerce
  customers --> commerce
  booking --> admin[analytics-admin]
  commerce --> admin
```
Arrows mean "may depend on" (solid) or "emits events consumed by" (dotted).

## 3. Request and approval (R1)

```mermaid
sequenceDiagram
  actor G as Guest
  participant W as Web (action)
  participant B as booking service
  participant DB as PostgreSQL
  participant J as Outbox job
  participant E as Email provider
  actor O as Owner
  G->>W: Submit request (validated, rate-limited)
  W->>B: createRequest(input)
  B->>DB: TX: insert appointment REQUESTED + outbox events
  B-->>W: ok(requestId)
  W-->>G: Confirmation + manage link
  J->>DB: Poll outbox (SKIP LOCKED)
  J->>E: Ack email (+ owner alert)
  O->>W: Approve (adjust duration?)
  W->>B: approve(id, actor)
  B->>DB: TX: lock request, insert schedule_entry
  alt overlap
    DB-->>B: exclusion violation
    B-->>W: Conflict (show conflicting entry)
  else free
    B->>DB: set APPROVED + audit + outbox
    J->>E: Approval email with calendar file
  end
```

## 4. Payment webhook handling (R2)

```mermaid
sequenceDiagram
  participant G as Gateway
  participant H as Webhook route handler
  participant DB as PostgreSQL
  G->>H: POST event (raw body + signature header)
  H->>H: Verify HMAC on raw body (constant-time)
  H->>DB: INSERT webhook_event(event_id) ON CONFLICT DO NOTHING
  alt duplicate event
    H-->>G: 200 (no-op)
  else new
    H->>DB: TX: update payment/order, decrement stock, outbox
    H-->>G: 200
  end
```

## 5. Order lifecycle (R2)

```mermaid
stateDiagram-v2
  [*] --> PENDING_PAYMENT: checkout started, stock reserved (TTL)
  PENDING_PAYMENT --> PAID: verified payment
  PENDING_PAYMENT --> EXPIRED: reservation timed out
  PENDING_PAYMENT --> PAYMENT_FAILED: gateway failure
  PAYMENT_FAILED --> PENDING_PAYMENT: retry
  PAID --> PACKED
  PACKED --> SHIPPED
  SHIPPED --> DELIVERED
  PAID --> READY_FOR_PICKUP: pickup orders
  READY_FOR_PICKUP --> COLLECTED
  PAID --> CANCELLED: before dispatch
  DELIVERED --> RETURN_REQUESTED
  RETURN_REQUESTED --> REFUNDED
  CANCELLED --> REFUNDED
  EXPIRED --> [*]
  COLLECTED --> [*]
  REFUNDED --> [*]
```

## 6. Outbox delivery

```mermaid
flowchart LR
  A[Business change] -->|same TX| B[(outbox_event: PENDING)]
  C[Polling job] -->|SELECT ... FOR UPDATE SKIP LOCKED| B
  C --> D{Handler idempotent<br/>dedupe key}
  D -->|success| E[DONE]
  D -->|error| F[retry with back-off<br/>attempts++]
  F -->|max attempts| G[FAILED -> visible to owner]
```

## 7. Deployment view (illustrative; hosting decision is [ADR-0012](adr/0012-hosting-and-environments.md))

```mermaid
flowchart LR
  DEV[Developer] --> GH[GitHub]
  GH -->|CI: lint, test, build| CI[GitHub Actions]
  CI -->|preview| PRE[Preview env + branch DB]
  CI -->|main| PROD[Production app]
  PROD --> DBP[(Managed PostgreSQL + PITR)]
  PROD --> CDN[(Media CDN)]
  PROD --> MON[Error tracking + uptime]
```
