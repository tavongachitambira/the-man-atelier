# User Roles and Permissions

> **Purpose:** Define who can do what, including object-level rules, so authorization can be implemented and tested uniformly.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Access control](../08-security-and-compliance/access-control.md) · [Authentication](../07-api-and-integrations/authentication-and-authorization.md) · [Data model](../06-database/data-model.md)

## 1. Roles

| Role | Description | Release |
|---|---|---|
| **Visitor** | Anonymous browser of public pages | R1 |
| **Guest requester** | Holds a signed token for **one** appointment (or order); no login | R1 |
| **Customer** | Authenticated optional account | R2 |
| **Owner** | Sole administrator; second factor required | R1 |
| **Assistant** | Limited admin (e.g. calendar only) | **R4 only**; not built or enabled earlier (Q-063) |
| **System** | Background jobs (expiry, reminders, outbox) | R1 |

## 2. Permission matrix (R1 unless stated)

C create · R read · U update · D delete · — none · *own* = only records tied to the actor's token/account.

| Resource | Visitor | Guest requester | Customer (R2) | Owner | System |
|---|---|---|---|---|---|
| Public content (services, portfolio, policies) | R | R | R | CRUD | R |
| Appointment request | C | R/cancel/reschedule *own* | R/cancel/reschedule *own* | R, decide, cancel, complete, no-show | expire |
| Counter-offer | — | accept/decline *own* | accept/decline *own* | C | expire |
| Availability, blocks, settings | — | — | — | CRUD | R |
| Customer records, notes | — | — | R/correct *own* (R2) | CRUD, export, erase | — |
| Consent records | C (via forms) | R *own* | R/withdraw *own* | R | — |
| Reference images | C (upload at request) | R *own* | R *own* | R | delete on schedule |
| Products, inventory (R2) | R published | R | R | CRUD | decrement/release |
| Orders, payments, refunds (R2) | C (checkout) | R *own* | R *own* | R, update, refund | webhook updates |
| Audit log | — | — | — | R | C |
| Notification outbox | — | — | — | R (failures), retry | process |

## 3. Rules

1. **Deny by default.** Every query and mutation checks authorization in the data-access layer, not only in routing or UI ([threat model](../08-security-and-compliance/threat-model.md), IDOR).
2. **Object-level checks** for every "own" row: the token or account must match the record; responses must not reveal whether a record exists.
3. **Owner actions need a recent second-factor session**; high-impact actions (erasure, refund, bulk delete) require re-authentication.
4. **No role is inferred from client input** (no `role` field accepted from forms).
5. **The Assistant role does not exist in R1 code**; adding it is an ADR-level change.
