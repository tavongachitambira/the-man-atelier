# Open Questions Register

> **Purpose:** Every fact the documentation needs but does not have. Nothing here has been invented; each unknown is `TBD` in the other documents and points back to a `Q-` ID.
> **Status:** Draft v0.1 · 2026-12-07 · **Send groups A and B to the owner first** — they gate MVP design
> **Related:** [Documentation guide](documentation-guide.md) · [Constraints and assumptions](../02-requirements/constraints-and-assumptions.md)

**Priority:** **P0** blocks MVP design or build · **P1** needed before MVP launch · **P2** needed before the release named in *Gates*. **Default** is what the documents assume *until answered* — it is an assumption, not a decision.

## A. Brand, identity and ownership

| ID | Question | Why it matters | Gates | P | Default assumed |
|---|---|---|---|---|---|
| Q-001 | What is the final business/brand name and spelling? (repo is `the-man-atelier`; project docs say "The Mane Atelier") | Domain, copy, legal pages, design system | Design, launch | P0 | "The Mane Atelier" is a **working name only** |
| Q-002 | Legal form (proprietorship/partnership/LLP/company), GSTIN status, other registrations? | Invoices, footer disclosures, grievance duties | Launch, R2 | P0 | Unknown |
| Q-003 | City/state, address, service area? Any home or on-location (e.g. bridal) services? | Local SEO, hours, GST state, scheduling model | Design | P0 | Single fixed location, India |
| Q-004 | Which site languages (English, Hindi, regional)? | i18n scope, content workload | MVP content | P1 | English only, i18n-ready |
| Q-005 | Does the owner already have a domain, website, Instagram, Google Business Profile, WhatsApp Business number? | Launch checklist, SEO continuity | Launch | P1 | None assumed |
| Q-006 | What photography/portfolio and testimonials exist, and were clients' permissions obtained? | Content is the critical path; consent is mandatory | MVP content | P0 | None; content is a launch dependency |
| Q-007 | The repo is public under the MIT licence. Is that intended for a commercial business, its brand assets and photography? | MIT lets anyone reuse code; confidential data must never be committed | Before code/content is added | P0 | Keep code-only in repo; no confidential data or client photos |
| Q-070 | Why build rather than buy (see [competitor analysis](../01-product/research/competitor-analysis.md) §6)? Which of brand, approval workflow, one system, ownership is non-negotiable? | May change scope or approach | Scope | P0 | Proceed with the build per the brief |
| Q-072 | Who is the grievance/privacy contact person for consumer complaints and data requests? | Required displays and process | Launch | P1 | Owner |

## B. Services, scheduling and appointments

| ID | Question | Why it matters | Gates | P | Default assumed |
|---|---|---|---|---|---|
| Q-010 | Service list, categories, durations, prices? | Catalogue content | MVP | P0 | TBD — never invented |
| Q-011 | Does price vary by hair length/thickness/condition? Which services need a consultation? | Pricing model (fixed/from/range) | MVP design | P0 | "From" pricing with factors |
| Q-012 | Do services have processing/wait time when another client could be served? Clean-up/buffer minutes? | Scheduling engine | MVP design | P0 | Single chair, no overlap, buffer per service |
| Q-013 | Patch tests, contraindications, preparation instructions per service? | Consultation form and emails | MVP content | P1 | Free-text per service |
| Q-014 | Are children or teens served? Minimum age? | DPDP verifiable parental consent for under-18s ([S21](../01-product/research/bibliography.md)) | MVP | P0 | Adults book; child's first name only |
| Q-015 | Opening hours, breaks, holidays, minimum notice, booking horizon, same-day rule? | Availability rules | MVP | P0 | Owner-configurable |
| Q-020 | How fast can the owner decide on requests? Who handles them while the owner is with a client? Preferred alert channel? | The approval SLA is the core promise | MVP | P0 | Window shown to customers is configurable; default text TBD |
| Q-021 | What happens when no decision is made in time (expire, remind, auto-decline)? | State machine | MVP | P0 | Expire with a polite message and rebooking link |
| Q-022 | Cancellation, reschedule, late-arrival and no-show policy (windows, fees)? | Policy pages, business rules | MVP | P0 | No fees in MVP; windows TBD |
| Q-023 | Are deposits wanted for any service (amount, refundable, when collected)? | Payments scope, state machine | R3 | P2 | None in MVP; state machine ready |
| Q-024 | Should repeat clients be auto-approved? | Hybrid booking | R4 | P2 | No |
| Q-025 | Pick an exact start time, or give a preferred window (morning/afternoon) and let the owner propose? | Form UX and conflict rules | MVP design | P0 | Exact time with up to 2 alternatives |
| Q-026 | Group, bridal or multi-service bookings? | Data model, duration logic | R3 | P2 | Single client, 1–3 services |
| Q-027 | Waitlist wanted? | Scope | R4 | P2 | No |

## C. Products and commerce

| ID | Question | Why it matters | Gates | P | Default assumed |
|---|---|---|---|---|---|
| Q-030 | Product range: number of SKUs, brands, price range, margins? | Store scope vs showcase | R2 | P1 | Small curated range |
| Q-031 | Resale of other brands or own label? | Licensing/labelling duties | R2 | P1 | Resale |
| Q-032 | Fulfilment: ship across India, local delivery, pickup only? Courier? COD accepted? | Largest operational burden | R2 gate | P1 | Pickup/reserve first |
| Q-033 | Returns/refund rules for opened hair products? | Policy, e-commerce rules | R2 | P1 | TBD |
| Q-034 | How is stock tracked today? Batches and expiry dates? | Inventory model; best-before display from Jan 2027 ([S27](../01-product/research/bibliography.md)) | R2 | P1 | Batch/expiry fields included |
| Q-035 | GST: registered? Rates for services and products? Price display basis? | Invoices, checkout | R2 | P1 | Prices tax-inclusive; rates TBD with the owner's CA |
| Q-036 | Who reviews marketing claims for products? | Misleading-claim risk | R2 | P1 | Owner, with a claims checklist |

## D. Payments and operations

| ID | Question | Why it matters | Gates | P | Default assumed |
|---|---|---|---|---|---|
| Q-040 | Preferred payment methods; Razorpay account and KYC status; settlement bank? | Integration | R2 | P1 | Razorpay, UPI/cards/netbanking |
| Q-041 | Budget: one-off and monthly (hosting, tools, fees)? | Hosting and vendor choice | Architecture | P0 | Lowest-cost managed stack |
| Q-042 | Who operates the admin day to day, on what device? | Mobile-first admin or not | Design | P0 | Owner, on a phone |
| Q-043 | Which decisions should reports support? | Dashboard scope | MVP | P1 | Requests, approvals, no-shows, revenue/orders |
| Q-044 | Accounting/invoicing tools in use? | Export formats | R2 | P2 | CSV export |

## E. Customers, communication and consent

| ID | Question | Why it matters | Gates | P | Default assumed |
|---|---|---|---|---|---|
| Q-050 | Preferred channels and tone; WhatsApp Business number? | Notification design | MVP | P1 | Email + WhatsApp click-to-chat |
| Q-051 | Review policy: when to ask, moderation rules? | Reviews | R3 | P2 | Curated testimonials first |
| Q-052 | Do before/after photos have written client release (faces, minors)? | DPDP and publicity rights | MVP | P0 | No client photo published without release |
| Q-053 | Interest in loyalty, promotions, gift cards? | Scope | R3+ | P2 | Deferred |
| Q-054 | Existing customer list: size, how collected, consent? | Migration and marketing lawfulness | Launch | P1 | Do not import without a lawful basis |
| Q-055 | Data retention wishes; who may see customer data? | Retention schedule, roles | MVP | P1 | Owner only; retention per [privacy doc](../08-security-and-compliance/privacy-and-data-protection.md) |

## F. Delivery and technology

| ID | Question | Why it matters | Gates | P | Default assumed |
|---|---|---|---|---|---|
| Q-060 | Who builds and for how many hours a week? Target launch? Peak seasons (weddings, festivals)? | Roadmap realism | Roadmap | P0 | One part-time developer; dates not committed |
| Q-061 | Hosting budget and any data-residency preference? | ADR-0012 | Architecture | P1 | Managed hosting near India |
| Q-062 | Plans for more stylists/locations within 24 months? | Schema readiness | Architecture | P1 | Possible; do not build, do not block |
| Q-063 | Will an assistant ever access the admin? | Roles, MFA, audit | MVP | P1 | Owner only |
| Q-064 | Who supports the site after launch? | Operations, incident response | Launch | P1 | Developer on request |
| Q-065 | Analytics: privacy-friendly or Google Analytics? | Consent UX | MVP | P1 | Privacy-friendly, cookieless |
| Q-066 | Accessibility commitment level? | NFRs | MVP | P1 | WCAG 2.2 AA |
