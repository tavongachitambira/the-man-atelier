# Functional Requirements

> **Purpose:** Testable statements of what the system shall do, traced to features. R1 is specified fully; R2 is specified at the level needed to design the data model and APIs.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Feature list](../01-product/feature-list.md) · [Business rules](business-rules.md) · [Acceptance criteria](acceptance-criteria.md) · [User stories](../03-users-and-experience/user-stories.md)

**Priority:** M/S/C = MoSCoW. Values marked *(Q-nnn)* are TBD and configurable.

## 1. Public website

| ID | Requirement | Feature | P | R |
|---|---|---|---|---|
| FR-PUB-001 | The home page shall present one primary call-to-action to the request flow, visible without scrolling at 360×640. | F-PUB-01 | M | R1 |
| FR-PUB-002 | Services shall be listed by category with price type, price or range, duration and the factors that change the price. | F-PUB-03 | M | R1 |
| FR-PUB-003 | Each service shall have its own URL with description, suitability, preparation notes and FAQs. | F-PUB-04 | M | R1 |
| FR-PUB-004 | The portfolio shall show images with alt text, filterable by style and hair type. | F-PUB-05 | M | R1 |
| FR-PUB-005 | An image of a client shall be publishable only with an attached consent record. | F-PUB-06 | S | R1 |
| FR-PUB-006 | Contact details, address, map link and opening hours shall come from admin settings. | F-PUB-07 | M | R1 |
| FR-PUB-007 | FAQ and policy pages shall show version and effective date. | F-PUB-08, F-PUB-09, F-LEG-05 | M | R1 |
| FR-PUB-008 | Every public page shall have a unique title and description, canonical URL, Open Graph image and fitting structured data. | F-SEO-01 | M | R1 |
| FR-PUB-009 | `sitemap.xml` and `robots.txt` shall exist; admin and private routes shall be excluded and `noindex`. | F-SEO-01 | M | R1 |
| FR-PUB-010 | Unknown URLs shall show a branded 404 with a route to the home page. | F-SEO-01 | M | R1 |
| FR-PUB-011 | The R1 product catalogue shall show products without a cart, with declarations (e.g. ingredients, expiry) where data exists. | F-CAT-01 | S | R1 |
| FR-PUB-012 | An About page shall present the stylist, with a route to the request flow. | F-PUB-02 | M | R1 |

## 2. Appointment requests

| ID | Requirement | Feature | P | R |
|---|---|---|---|---|
| FR-BKG-001 | A visitor shall submit a request without an account: 1–3 services, one preferred date and time, and up to two alternates. | F-BKG-01 | M | R1 |
| FR-BKG-002 | The form shall show indicative availability computed from working hours, time off, active schedule entries, minimum notice, horizon, and service duration plus buffer, labelled as not confirmed. | F-BKG-02 | M | R1 |
| FR-BKG-003 | Before submission the form shall show price type or range, duration, cancellation policy and the reply window. | F-BKG-01 | M | R1 |
| FR-BKG-004 | The form shall collect name, email and phone, plus optional consultation answers clearly marked optional. | F-BKG-03 | M | R1 |
| FR-BKG-005 | The form shall accept up to 3 reference images within type and size limits, stored privately. | F-BKG-04 | S | R1 |
| FR-BKG-006 | On submission the system shall create the request as `REQUESTED` with `expires_at`, email an acknowledgement with a manage link, and alert the owner. | F-BKG-01, F-BKG-05 | M | R1 |
| FR-BKG-007 | Submission shall be protected by rate limits, a bot challenge and an open-request cap per contact. | F-PLT-06 | M | R1 |
| FR-BKG-008 | The manage page (signed link, no login) shall show status, details, policy and only the actions valid in the current state. | F-BKG-05 | M | R1 |
| FR-BKG-009 | The customer shall cancel a `REQUESTED` request at any time and an `APPROVED` appointment until the cancellation cut-off *(Q-022)*. | F-BKG-07 | M | R1 |
| FR-BKG-010 | The customer shall request a reschedule; this creates a linked new request while the original stays `APPROVED` until the new one is approved. | F-BKG-06 | M | R1 |
| FR-BKG-011 | A request undecided at `expires_at` shall become `EXPIRED` and the customer shall be notified with a rebooking link. | F-BKG-09 | M | R1 |
| FR-BKG-012 | When the owner proposes alternatives the customer shall accept one (re-checked for conflicts) or decline. | F-BKG-08 | S | R1 |
| FR-BKG-013 | Approval emails shall include a calendar file. | F-BKG-10 | S | R1 |
| FR-BKG-014 | All times shall be shown in IST and stored in UTC. | — | M | R1 |

## 3. Owner admin

| ID | Requirement | Feature | P | R |
|---|---|---|---|---|
| FR-ADM-001 | Admin access shall require authentication with a second factor (passkey or TOTP); there shall be no public sign-up. | F-ADM-01 | M | R1 |
| FR-ADM-002 | The inbox shall list pending requests oldest first, with conflict indicators and a contact-verified badge. | F-ADM-02 | M | R1 |
| FR-ADM-003 | The owner shall approve a request, optionally adjusting duration and price estimate; the system shall re-check overlap atomically and refuse with the conflicting entry shown. | F-ADM-02 | M | R1 |
| FR-ADM-004 | The owner shall reject with a reason from a list plus optional note, optionally proposing up to 3 alternatives. | F-ADM-02, F-BKG-08 | M | R1 |
| FR-ADM-005 | After an approval, overlapping pending requests shall be flagged to the owner and not auto-rejected. | F-ADM-02 | M | R1 |
| FR-ADM-006 | Day and week calendar views shall show appointments and blocks; the owner shall create, edit and delete blocks. | F-ADM-03 | M | R1 |
| FR-ADM-007 | Availability settings shall cover weekly hours with breaks, exceptions, holidays, lead time, horizon, slot granularity and daily cap. | F-ADM-04 | M | R1 |
| FR-ADM-008 | Services shall be managed (price type, duration, buffer, category, content, visibility, order); saving shall refresh public pages. | F-ADM-05 | M | R1 |
| FR-ADM-009 | Portfolio items shall be managed with upload, alt text, tags, order and consent attachment. | F-ADM-06 | M | R1 |
| FR-ADM-010 | Customer records shall hold history, private notes and consent log, with export, correction and erasure actions. | F-ADM-07, F-LEG-02 | M | R1 |
| FR-ADM-011 | The owner shall mark appointments `COMPLETED` or `NO_SHOW` only after the start time. | F-ADM-08 | M | R1 |
| FR-ADM-012 | Settings shall cover business contact, reply window, policy texts and notification preferences. | F-ADM-09 | M | R1 |
| FR-ADM-013 | A dashboard shall show pending count, oldest pending age, and today's and this week's appointments. | F-ADM-13 | S | R1 |
| FR-ADM-014 | Every state-changing owner action shall be written to an audit log with actor, time and before/after values. | F-ADM-14 | M | R1 |
| FR-ADM-015 | All admin functions in this section shall be usable at 360 px width. | F-ADM-02 | M | R1 |

## 4. Notifications

| ID | Requirement | Feature | P | R |
|---|---|---|---|---|
| FR-NTF-001 | Emails shall be sent for: received, approved, rejected, alternatives proposed, expired, cancelled, and reschedule outcomes. | F-NTF-01 | M | R1 |
| FR-NTF-002 | The owner shall be alerted on each new request and when a request passes 50% and 90% of its reply window, with a link to the inbox and a WhatsApp click-to-chat link for the customer. | F-NTF-02 | M | R1 |
| FR-NTF-003 | Reminders shall be sent 24 hours before an appointment (optionally also 2 hours). | F-NTF-03 | S | R1 |
| FR-NTF-004 | Notifications shall be queued via an outbox with retry and de-duplication; failures shall be visible to the owner. | F-NTF-01 | M | R1 |
| FR-NTF-005 | Transactional emails shall carry no marketing content unless separate consent exists. | F-LEG-01 | M | R1 |

## 5. Legal and platform

| ID | Requirement | Feature | P | R |
|---|---|---|---|---|
| FR-LEG-001 | The request form shall link the privacy notice at the point of collection and record the notice version. | F-LEG-01 | M | R1 |
| FR-LEG-002 | Optional purposes (marketing messages, publishing photos, testimonials) shall use separate, unticked, withdrawable consents recorded with time and version. | F-LEG-01 | M | R1 |
| FR-LEG-003 | The owner shall be able to fulfil access, correction and erasure requests for a customer, subject to the retention schedule. | F-LEG-02 | M | R1 |
| FR-LEG-004 | Non-essential analytics or cookies shall load only after consent; cookieless analytics shall be disclosed in the notice. | F-LEG-03 | M | R1 |
| FR-LEG-005 | The footer shall show business name, contact, address and grievance contact. | F-LEG-04 | M | R1 |
| FR-PLT-001 | Public and admin interfaces shall meet WCAG 2.2 AA. | F-PLT-04 | M | R1 |
| FR-PLT-002 | Errors, uptime and key business events shall be monitored with alerts. | F-PLT-02 | M | R1 |
| FR-PLT-003 | Database and media backups shall exist with a documented, rehearsed restore. | F-PLT-03 | M | R1 |
| FR-PLT-004 | UI strings shall be externalised to allow translation. | F-PLT-05 | S | R1 |
| FR-PLT-005 | Privacy-friendly analytics shall record the events in the taxonomy without personal data. | F-PLT-01 | M | R1 |

## 6. Commerce and accounts (R2 — specified to design data and APIs)

| ID | Requirement | Feature | P | R |
|---|---|---|---|---|
| FR-CAT-001 | Products shall have variants, images, ingredients, usage, hair-type tags, price (tax-inclusive, MRP rules) and mandatory declarations. | F-CAT-01 | M | R2 |
| FR-CAT-002 | Stock shall be tracked per variant with batches carrying expiry/best-before dates; the date shall be displayed on the product page. | F-ADM-11 | M | R2 |
| FR-CAT-003 | A shopper shall reserve a product for pickup at an appointment, paid in person. | F-CAT-02 | S | R2 |
| FR-COM-001 | A cart shall show line items, shipping and the total payable before any payment step; no add-on shall be pre-selected. | F-COM-01 | M | R2 |
| FR-COM-002 | Guests shall check out without creating an account. | F-COM-02 | M | R2 |
| FR-COM-003 | Prices, shipping and totals shall be computed on the server from stored data, never from client-supplied amounts. | F-COM-03 | M | R2 |
| FR-COM-004 | Payment shall be completed through the gateway; success shall be confirmed server-side by verified signature and webhook before an order is marked paid. | F-COM-03 | M | R2 |
| FR-COM-005 | Webhook handling shall be idempotent and tolerate duplicate and out-of-order events. | F-COM-03 | M | R2 |
| FR-COM-006 | Stock shall be reserved for a limited time when payment starts and decremented atomically; overselling shall be impossible. | F-COM-07 | M | R2 |
| FR-COM-007 | Orders shall move through defined statuses with customer notifications and owner controls. | F-COM-05 | M | R2 |
| FR-COM-008 | Invoices shall show the seller's name and required details. | F-COM-05 | M | R2 |
| FR-COM-009 | Returns and refunds shall follow the published policy and be recorded and reconcilable with the gateway. | F-COM-06 | M | R2 |
| FR-ACC-001 | A customer may optionally create an account by magic link or one-time code and see appointment and order history. | F-ACC-01, F-ACC-02 | S | R2 |
| FR-ACC-002 | Customers shall be able to request access, correction and erasure of their data through the site. | F-LEG-02 | M | R2 |
