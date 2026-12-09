# Architecture Design — Modular Monolith

> **Purpose:** Specify the internal structure: modules, dependency rules, layering, domain events, and which design patterns are used (and avoided) and why.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [System overview](system-overview.md) · [Backend architecture](backend-architecture.md) · [ADR-0004](adr/0004-modular-monolith.md)
> **References:** [Refactoring.Guru catalog](https://refactoring.guru/design-patterns/catalog) [S43](../01-product/research/bibliography.md) · [microservices.io patterns](https://microservices.io/articles/index.html) [S44](../01-product/research/bibliography.md) · [system-design-primer](https://github.com/donnemartin/system-design-primer) [S45](../01-product/research/bibliography.md)

## 1. Modules

| Module | Responsibility | Owns (tables) | May depend on |
|---|---|---|---|
| `catalog-services` | Services, categories, price types, content | service, service_category | — |
| `scheduling` | Working hours, blocks, schedule entries, availability engine (pure) | availability_rule, availability_exception, schedule_entry | catalog-services (read) |
| `booking` | Appointment requests and lifecycle, counter-offers, manage tokens | appointment, appointment_service, counter_offer, manage_token | scheduling, catalog-services, customers, notifications (via events) |
| `customers` | Customer records, consents, notes, data-rights actions | customer, consent_record, customer_note | — |
| `content` | Portfolio, testimonials, FAQ, policies, business profile | portfolio_item, media_asset, policy_document, faq, business_profile | media |
| `media` | Upload/delivery adapter, private reference images, retention | media_asset (shared) | — |
| `notifications` | Outbox, templates, channel adapters, delivery status | outbox_event, notification | — (consumes events) |
| `identity` | Owner (and R2 customer) authentication, sessions, MFA, authorization policy | user, session, credential | — |
| `commerce` *(R2)* | Products, inventory, cart, orders, payments, refunds | product, variant, stock_batch, order, payment, refund … | catalog (read), customers, notifications |
| `analytics-admin` | Dashboard read models, audit log | audit_log | read-only on others |
| `platform` | Config, logging, rate limiting, errors, feature flags, time/money utilities | — | — |

**Dependency rules** (enforced by lint/boundary checks in CI — [coding standards](../10-development/coding-standards.md)):
1. A module exposes only its `index.ts` public API; other modules never import its internals or touch its tables.
2. Dependencies point **down** the table above; cycles are forbidden. Cross-module reactions use **domain events**, not calls.
3. `platform` may not import any domain module.
4. UI code (routes/components) calls application services; it never queries the database.

## 2. Layers inside a module

```
routes / server actions / route handlers      ← transport: parse, authenticate, map result
application services (use-case functions)     ← orchestration, transaction boundary, authorization check
domain (pure TypeScript)                      ← entities, state machine, availability engine, pricing — no I/O
data access (repositories using Prisma/SQL)   ← the only place that touches the database; takes an `actor`
adapters (email, media, payments)             ← ports/adapters for third parties
```
Authorization is enforced in **application services and data access** (deny by default), not only in routing or middleware — a lesson reinforced by framework-level vulnerabilities ([S38](../01-product/research/bibliography.md), [S39](../01-product/research/bibliography.md); [threat model](../08-security-and-compliance/threat-model.md)).

## 3. Domain events and the outbox

Application services emit events (e.g. `AppointmentRequested`, `AppointmentApproved`, `AppointmentExpired`) by inserting rows into `outbox_event` **in the same transaction** as the state change ([transactional outbox](https://microservices.io/articles/index.html), [S44](../01-product/research/bibliography.md)). A polling publisher job reads pending rows with `FOR UPDATE SKIP LOCKED`, runs handlers (email, owner alert, cache revalidation) and marks them done. Handlers are **idempotent** (idempotent-consumer pattern, dedupe key per event+handler). This gives at-least-once delivery without a message broker.

## 4. Design patterns: used, and why

| Pattern ([catalog](https://refactoring.guru/design-patterns/catalog)) | Where | Rationale |
|---|---|---|
| **State** (as an explicit transition table + pure function in TypeScript) | Appointment and order lifecycles | Illegal transitions become impossible and testable; classes add little in TS |
| **Strategy** | Payment provider, notification channel, price display rules | Swap implementation without touching callers |
| **Adapter** | Email, media, payment SDKs | Anti-corruption layer; limits vendor lock-in |
| **Facade** | Each module's public API | Narrow, stable surface |
| **Observer** (domain events) | Cross-module reactions | Decouples booking from notifications |
| **Command** | Admin actions as named operations (`ApproveAppointment`) | Natural place for authorization, audit entry and idempotency |
| **Factory Method / Builder** | Provider selection by config; test data builders | Keeps construction out of business code |
| **Decorator** | Cross-cutting wrappers (logging, timing, caching) around repositories/adapters | Optional; only if duplication appears |
| **Template Method** | Job runner skeleton (lock, run, record, release) | One safe way to write jobs |

**Deliberately avoided:** Singleton (except the pooled DB client managed by the runtime), Visitor, Flyweight, Prototype, Abstract Factory, Mediator — no problem here justifies them.

## 5. microservices.io and system-design-primer concepts applied

| Concept | Decision |
|---|---|
| Monolithic architecture vs microservices | **Monolith, modular.** One owner, one developer, small load: microservices would add distributed-systems cost with no benefit. Revisit only with evidence ([system overview §5](system-overview.md)). |
| Transactional outbox / polling publisher / idempotent consumer | Adopted (§3) |
| Saga | **Not needed**: one database transaction covers booking and approval; for payments use the order state machine + webhooks + reconciliation (a simple, explicit process, not a distributed saga) |
| Database per service, API gateway | Rejected (no services) |
| Audit logging, exception tracking, health check API, application metrics | Adopted ([monitoring](../11-deployment-and-operations/monitoring-and-logging.md)) |
| Strangler fig | Extraction method if a module is ever split out |
| Caching (CDN, cache-aside, ISR) | Public content cached at the edge and revalidated on owner edits; availability is **not** cached beyond seconds |
| Rate limiting (token bucket), idempotency, async work | Adopted for public forms, webhooks and jobs |
| Consistency vs availability | Bookings and stock need **strong consistency** (single primary database, constraints); notifications and analytics are eventually consistent |
| Back-of-envelope sizing | At A-005 volumes a single small PostgreSQL instance is ample; design effort goes to correctness |

## 6. Cross-cutting rules

Time: UTC in storage, IST for display ([ADR-0011](adr/0011-money-and-time-handling.md)). Money: integer paise. IDs: opaque, non-sequential public identifiers (no enumerable IDs in URLs). Config: validated at startup. Errors: typed domain errors mapped at the edge. Feature flags: R2 code may ship dark.
