# Project Glossary

> **Purpose:** One meaning per term, used consistently across all documents and, later, in code and UI copy.
> **Status:** Draft v0.1 · 2026-12-07
> **Related:** [Documentation guide](documentation-guide.md) · [Data dictionary](../06-database/data-dictionary.md)

| Term | Meaning |
|---|---|
| **Owner** | The business owner and sole stylist; the only admin user in R1. |
| **Visitor / Customer / Guest** | *Visitor* browses. *Customer* is a person with a customer record (created from a request or order). *Guest* acts without a login. A **customer record** is not a **user account**. |
| **User (account)** | A login identity (owner now; optional customer accounts in R2). |
| **Service** | A thing the owner offers (e.g. a cut). Has a price type, duration and buffer. Content is TBD. |
| **Price type** | `FIXED`, `FROM`, `RANGE`, or `CONSULTATION`. "From" means the price depends on listed factors. |
| **Appointment request** | A customer's ask for a time. Not a commitment by the business. Status `REQUESTED`. |
| **Appointment** | A request the owner has `APPROVED`; it blocks the calendar. Same record as the request, later in its lifecycle. |
| **Counter-offer** | The owner's proposed alternative time(s) instead of a plain rejection. |
| **Reply window (SLA text)** | The time customers are told to expect a decision in. Configurable (Q-020). |
| **Expiry** | A request that gets no decision by its deadline moves to `EXPIRED` and the customer is told. |
| **Schedule entry** | A row that occupies the calendar: an appointment or an owner-created block. Overlap is prevented among active entries. |
| **Block** | Owner-created unavailable time (leave, holiday, personal). |
| **Manage link** | A signed, single-appointment link that lets a guest see status, reschedule or cancel. |
| **Consultation** | Optional pre-appointment answers about hair and goals, plus reference photos. |
| **Deposit** | An advance payment against an appointment. Not in R1 (Q-023). |
| **Reserve for pickup** | R2: hold a product for collection at an appointment, paid in person. |
| **Order / Payment / Refund** | R2 commerce records. Money is stored as integer paise. |
| **Stock reservation** | A time-limited hold of inventory while a payment is in progress. |
| **Batch (lot)** | A group of units of a product with a shared expiry/best-before date. |
| **Data principal / fiduciary** | DPDP Act terms: the person the data is about / the business deciding why and how it is processed (the owner). |
| **Dark pattern** | Deceptive interface practice regulated in India; 13 types are specified ([S22](../01-product/research/bibliography.md)). |
| **MoSCoW** | Must / Should / Could / Won't — priority labels. |
| **R0–R4** | Release phases; R1 is the MVP. |
| **ADR** | Architecture Decision Record. Status: Proposed, Accepted, Needs evaluation, Superseded. |
| **Modular monolith** | One deployable application organised into modules with enforced boundaries. |
| **Outbox** | A table of pending side-effects (emails, webhooks) written in the same transaction as the business change, then delivered reliably. |
| **Idempotency key** | A client-supplied token that makes a repeated request safe (no duplicate order/payment). |
| **IST** | India Standard Time, UTC+05:30, no daylight saving. Times are stored in UTC and shown in IST. |
| **TBD (Q-nnn)** | Unknown, tracked in [open questions](open-questions.md). |
