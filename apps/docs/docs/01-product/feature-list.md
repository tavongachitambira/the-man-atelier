# Feature Catalogue

> **Purpose:** The single list of features with release, priority and the problems they solve. Requirements ([FR](../02-requirements/functional-requirements.md)) elaborate the R1 Must/Should rows.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed — priorities need owner sign-off
> **Related:** [Scope](scope-and-out-of-scope.md) · [Roadmap](roadmap.md) · [Opportunity evaluation](research/opportunity-evaluation.md)

**Legend:** **M** Must · **S** Should · **C** Could · **W** Won't (for now). **R** = release. *Solves* references [P-](research/customer-problems.md)/[B-](research/business-problems.md)/[O-](research/opportunity-evaluation.md) IDs.

## Public website (PUB) and content

| ID | Feature | R | P | Solves | Notes |
|---|---|---|---|---|---|
| F-PUB-01 | Home: brand story, single primary CTA, featured work | R1 | M | P-06, P-14 | CTA visible without scrolling on mobile |
| F-PUB-02 | About the stylist | R1 | M | P-06 | Copy TBD |
| F-PUB-03 | Services and prices menu (categories; fixed/from/range; duration; factors) | R1 | M | P-01, P-03 | Content TBD (Q-010, Q-011) |
| F-PUB-04 | Service detail page (inclusions, suitability, preparation, FAQs) | R1 | M | P-02, P-07 | One URL per service for SEO |
| F-PUB-05 | Portfolio gallery with filters (style, hair type) | R1 | M | P-06 | Real photography is a dependency |
| F-PUB-06 | Before/after gallery | R1 | S | P-06 | Only with documented consent (Q-052) |
| F-PUB-07 | Contact, location map link, opening hours | R1 | M | B-10 | Hours come from availability settings |
| F-PUB-08 | FAQ | R1 | M | B-10, P-08 | |
| F-PUB-09 | Policy pages: cancellation, privacy, terms (shipping/returns in R2) | R1 | M | P-08, P-13 | Versioned (F-LEG-05) |
| F-PUB-10 | Curated testimonials | R1 | S | P-06 | Consent required |
| F-PUB-11 | Service finder quiz (rule-based) | R3 | C | P-02 | O-07 |

## Booking (BKG)

| ID | Feature | R | P | Solves | Notes |
|---|---|---|---|---|---|
| F-BKG-01 | Guest appointment request: service(s), preferred time(s), contact | R1 | M | P-04, P-12 | No account; email verification of contact |
| F-BKG-02 | Indicative availability on the form | R1 | M | P-04 | Labelled "not confirmed until approved" |
| F-BKG-03 | Consultation questions (hair length/type/history, goal) | R1 | M | P-02, P-03 | Optional fields; minimal health data |
| F-BKG-04 | Reference photo upload (≤ 3) | R1 | S | P-03 | Private storage, EXIF stripped, auto-delete |
| F-BKG-05 | Status/manage page via signed single-appointment link | R1 | M | P-05, P-10 | No login required |
| F-BKG-06 | Reschedule as a linked new request | R1 | M | P-08 | Original slot kept until new one approved |
| F-BKG-07 | Customer cancellation within policy | R1 | M | P-08 | Windows TBD (Q-022) |
| F-BKG-08 | Owner counter-offer (alternative times) | R1 | S | P-05 | O-06 |
| F-BKG-09 | Reply-window messaging and request expiry | R1 | M | P-05 | Q-020, Q-021 |
| F-BKG-10 | Add-to-calendar (.ics) | R1 | S | P-10 | |
| F-BKG-11 | Deposit at approval (Razorpay) | R3 | C | P-09 | Owner-gated (Q-023); state machine ready |
| F-BKG-12 | Trusted-client auto-approve | R4 | C | P-05 | O-12 |
| F-BKG-13 | Waitlist | R4 | C | — | O-20 |
| F-BKG-14 | Multi-service/group bookings | R3 | C | — | Q-026; R1 supports 1–3 services per request |

## Owner admin (ADM)

| ID | Feature | R | P | Solves | Notes |
|---|---|---|---|---|---|
| F-ADM-01 | Secure login: passkey or TOTP, recovery codes | R1 | M | — | Owner-only; see [access control](../08-security-and-compliance/access-control.md) |
| F-ADM-02 | Request inbox: approve/reject/counter, adjust duration/price estimate, conflict view | R1 | M | B-01, B-03, B-04 | One-tap on mobile |
| F-ADM-03 | Calendar: day/week, appointments and blocks | R1 | M | B-01 | |
| F-ADM-04 | Availability: weekly hours, time off, holidays, lead time, horizon, buffers | R1 | M | B-03 | |
| F-ADM-05 | Service and price management | R1 | M | B-07 | Drives site, form, emails |
| F-ADM-06 | Portfolio and content management | R1 | M | B-07 | Upload, order, alt text, consent flag |
| F-ADM-07 | Customer records: history, notes, consents | R1 | S | B-05 | Notes treated as confidential |
| F-ADM-08 | Mark completed / no-show | R1 | M | B-06 | Feeds metrics |
| F-ADM-09 | Business settings: contact, SLA text, policies | R1 | M | B-07 | |
| F-ADM-10 | Product management | R2 | M | B-08 | Includes mandatory declarations |
| F-ADM-11 | Inventory with batches and expiry | R2 | M | B-08 | Best-before display ([S27](research/bibliography.md)) |
| F-ADM-12 | Order management and refunds | R2 | M | B-09 | |
| F-ADM-13 | Dashboard: pending, today, week; reports R2 | R1 | S | B-12 | |
| F-ADM-14 | Audit log of owner actions | R1 | M | — | Security and dispute evidence |
| F-ADM-15 | Review moderation | R3 | S | B-11 | |

## Notifications (NTF)

| ID | Feature | R | P | Solves | Notes |
|---|---|---|---|---|---|
| F-NTF-01 | Customer emails: received, approved, rejected, alternative, expired, cancelled | R1 | M | P-05, P-10 | Plain, honest copy |
| F-NTF-02 | Owner alerts: new request, SLA reminder; WhatsApp click-to-chat link | R1 | M | B-04 | |
| F-NTF-03 | Appointment reminders (24 h; optional 2 h) | R1 | S | P-10, B-06 | |
| F-NTF-04 | Order emails | R2 | M | P-13 | |
| F-NTF-05 | WhatsApp Business API templates | R3 | C | — | O-17 |
| F-NTF-06 | PWA install and web push for owner | R3 | C | B-04 | O-18 |

## Catalogue and commerce (CAT/COM) and accounts (ACC)

| ID | Feature | R | P | Solves | Notes |
|---|---|---|---|---|---|
| F-CAT-01 | Product catalogue: categories, variants, images, ingredients, usage, hair-type tags, mandatory declarations | R1 (showcase) | S | P-11 | R1 has no cart |
| F-CAT-02 | Reserve for pickup / add to my appointment | R2 | S | O-05 | Bridge to full store |
| F-COM-01 | Cart | R2 | M | P-01 | Total price visible |
| F-COM-02 | Guest checkout | R2 | M | P-12 | |
| F-COM-03 | Razorpay payments (UPI, cards, netbanking) | R2 | M | — | Server-verified |
| F-COM-04 | Shipping/pickup options and charges | R2 | M | P-13 | Q-032 |
| F-COM-05 | Order confirmation, tracking, invoice | R2 | M | P-13 | Seller name on invoice |
| F-COM-06 | Returns and refunds workflow | R2 | M | P-13 | Q-033 |
| F-COM-07 | Stock reservation and oversell protection | R2 | M | — | Atomic decrement |
| F-COM-08 | Verified product reviews | R3 | S | P-06 | O-19 |
| F-COM-09 | Discount codes and promotions | R3 | C | — | Prior-price rule |
| F-COM-10 | Gift cards | R4 | W/C | — | Regulatory research first |
| F-COM-11 | Bundles / recommendations by service | R3 | C | P-11 | O-10 |
| F-ACC-01 | Optional customer account (magic link/OTP) | R2 | S | P-12 | |
| F-ACC-02 | Order and appointment history | R2 | S | — | |
| F-ACC-03 | Saved addresses | R2 | C | — | |
| F-ACC-04 | Hair profile | R3 | C | — | O-08 |

## Engagement (ENG)

| ID | Feature | R | P | Solves | Notes |
|---|---|---|---|---|---|
| F-ENG-01 | Verified post-visit review request | R3 | S | P-06 | |
| F-ENG-02 | Rebooking reminders | R3 | C | — | O-09 |
| F-ENG-03 | Referral / loyalty | R4 | C | — | Deferred (O-13, O-14) |
| F-ENG-04 | AI-assisted owner drafting | R4 | C | B-04 | Human approval only |
| F-ENG-05 | Customer AI chatbot / face-shape recommender | — | W | — | Rejected ([§3](research/opportunity-evaluation.md)) |

## Search, legal, platform (SEO / LEG / PLT)

| ID | Feature | R | P | Solves | Notes |
|---|---|---|---|---|---|
| F-SEO-01 | Per-page metadata, Open Graph, sitemap, robots, LocalBusiness structured data | R1 | M | [20 Checks](../09-testing-and-quality/quality-gates.md) | |
| F-SEO-02 | Google Business Profile aligned with site (process, not code) | R1 | M | — | Owner task (process) — verified in the launch checklist |
| F-LEG-01 | Privacy notice, consent capture and consent log | R1 | M | P-16 | DPDP-ready |
| F-LEG-02 | Data-rights handling (access, correction, erasure) | R1 admin / R2 self-service | M | — | Process + admin tooling |
| F-LEG-03 | Cookie/analytics consent (only if non-essential tracking is used) | R1 | M | — | Cookieless analytics avoids it (Q-065) |
| F-LEG-04 | Grievance contact and seller details | R1 (contact) / R2 (store) | M | P-13 | Q-072 |
| F-LEG-05 | Policy versioning with acceptance records | R1 | S | — | |
| F-PLT-01 | Privacy-friendly analytics and event taxonomy | R1 | M | — | [Goals §4](goals-and-success-metrics.md) |
| F-PLT-02 | Error monitoring, uptime checks, structured logs | R1 | M | — | |
| F-PLT-03 | Backups with a rehearsed restore | R1 | M | — | |
| F-PLT-04 | WCAG 2.2 AA baseline | R1 | M | P-15 | |
| F-PLT-05 | i18n-ready structure (English only at launch) | R1 | S | — | Q-004 |
| F-PLT-06 | Rate limiting and bot protection on public forms | R1 | M | — | |
| F-PLT-07 | Feature flags | R1 | S | — | Ship R2 code dark |
