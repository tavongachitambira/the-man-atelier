# Third-Party Services Register

> **Purpose:** Every external service, what data it receives, where it sits in the architecture, and how to leave it. Required to answer DPDP questions about processors.
> **Status:** Draft v0.1 · 2026-12-07 · Provider names are **candidates**; contract, data-location and pricing details are **TBD** unless stated.
> **Related:** [Integration architecture](../05-architecture/integration-architecture.md) · [Technology stack](../05-architecture/technology-stack.md) · [Privacy](../08-security-and-compliance/privacy-and-data-protection.md)

| Service | Purpose | Release | Personal data shared | Cost basis | Lock-in / exit | Status |
|---|---|---|---|---|---|---|
| Hosting platform | Run the app | R1 | All app data in transit | TBD ([ADR-0012](../05-architecture/adr/0012-hosting-and-environments.md)) | Standalone container build documented | Needs evaluation |
| Managed PostgreSQL | System of record | R1 | **All** personal data | TBD | Standard SQL dump/restore | Needs evaluation |
| Email provider | Transactional email | R1 | Name, email, appointment details | TBD (candidate: Resend; alternatives SES, Postmark, Brevo, ZeptoMail) | Adapter swap; our DNS records | Needs evaluation |
| Media/CDN | Images | R1 | Public images; private customer photos | TBD ([ADR-0009](../05-architecture/adr/0009-media-storage-and-delivery.md)) | `MediaPort`; export originals | Needs evaluation |
| Analytics | Aggregate usage | R1 | None intended (cookieless, no personal data in events) | TBD | Replace script | Needs evaluation |
| Error monitoring | Diagnose failures | R1 | Must be scrubbed of personal data | TBD | Replace SDK | Needs evaluation |
| Uptime monitor | Availability alerts | R1 | None | TBD | Replace | Needs evaluation |
| Bot challenge | Abuse protection on forms | R1 | IP/behavioural signals | TBD (privacy-respecting option preferred) | Replace widget | Needs evaluation |
| Domain registrar and DNS | Domain, email auth records | R1 | Owner contact | TBD | Transfer domain | Owner decision (Q-005) |
| GitHub | Source, CI | R1 | None (no personal data in repo) | Free/paid | Git is portable | In use |
| Razorpay | Payments | R2 | Name, contact, order, payment details (handled by gateway) | 2% + GST ([S13](../01-product/research/bibliography.md), [S14](../01-product/research/bibliography.md)) | `PaymentProvider` port | Proposed |
| WhatsApp | Click-to-chat links (R1); Business API (R3) | R1 / R3 | Only what the user sends in their own app | Links free; API pricing **not verified** | Channel strategy | R1 links only |
| Google Business Profile, maps | Local discovery | R1 | None via our site (links only) | Free | n/a | Owner-managed |
| Fonts | Typography | R1 | None (self-hosted) | Licence TBD | n/a | — |

## Onboarding checklist for any new vendor

Purpose and minimum data · data location and sub-processors · terms/DPA availability · security posture and incident history · pricing at A-005 volume and fee-change policy · export and deletion · uptime/SLA expectations · exit plan · entry in this register **before** integration.
