# Product Overview

> **Purpose:** Describe *what* the product is: its parts, users and capability map by release. (The *why* is in [vision](product-vision.md).)
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Scope](scope-and-out-of-scope.md) · [Feature list](feature-list.md) · [System overview](../05-architecture/system-overview.md)

## 1. Parts of the product

| Part | Users | Purpose | First release |
|---|---|---|---|
| **Public website** | Visitors, clients | Brand, portfolio, services and prices, policies, contact, SEO | R1 |
| **Appointment requests** | Guests, clients | Ask for a time; follow status; change or cancel | R1 |
| **Owner admin** | Owner (later assistant) | Decide requests, manage calendar, services, content, customers | R1 |
| **Notifications** | Clients, owner | Email now; WhatsApp links now, API later | R1 |
| **Shop** | Shoppers | Catalogue (R1 showcase) → reserve/checkout (R2) | R1 / R2 |
| **Accounts** | Returning customers | Optional history and saved details | R2 |
| **Engagement** | Clients | Reviews, rebooking nudges, promotions | R3 |

## 2. Context

```mermaid
flowchart LR
  V[Visitor / client] -->|browse, request, buy| W[Public website]
  O[Owner] -->|decide, manage| A[Admin]
  W --- P[(Platform: one modular application)]
  A --- P
  P --> DB[(PostgreSQL)]
  P --> M[Media storage / CDN]
  P --> E[Email provider]
  P --> PG[Payment gateway - R2]
  P -.-> WA[WhatsApp - links R1, API R3]
```

## 3. Capability map by release

| Capability | R1 MVP | R2 | R3 | R4 |
|---|---|---|---|---|
| Brand site, services, portfolio, policies | ● | | | |
| Approval-based requests, status page, reschedule/cancel | ● | | | |
| Owner inbox, calendar, availability, services, content | ● | | | |
| Email notifications, reminders | ● | | | |
| Product catalogue (showcase) | ● | | | |
| Reserve for pickup, cart, checkout, orders, inventory, returns | | ● | | |
| Optional customer account, history | | ● | | |
| Reviews, rebooking nudges, WhatsApp API, deposits (if wanted), PWA push | | | ● | |
| Trusted-client auto-approve, loyalty/gift cards (if justified), AI drafting, multi-stylist | | | | ● |

Priority and detail per item: [feature list](feature-list.md).
