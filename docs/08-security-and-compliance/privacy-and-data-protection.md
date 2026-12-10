# Privacy and Data Protection

> **Purpose:** Design the platform to meet India's DPDP Act regime from the first line of code, and state what must still be confirmed by a professional.
> **Status:** Draft v0.1 · 2026-12-07 · **Orientation, not legal advice.** Based on commentary [S18](../01-product/research/bibliography.md)–[S21](../01-product/research/bibliography.md); primary texts must be read by counsel before launch.
> **Related:** [Data dictionary](../06-database/data-dictionary.md) · [Legal considerations](legal-and-regulatory-considerations.md) · [Media storage](../07-api-and-integrations/media-storage.md)

## 1. Timeline (verified in secondary sources)

DPDP Rules notified 13–14 Nov 2025 (sources differ on the day) · consent-manager provisions from 13 Nov 2026 · **core duties (notice, consent, safeguards, breach reporting, retention, children's data) from 13 May 2027** ([S18](../01-product/research/bibliography.md), [S19](../01-product/research/bibliography.md), [S20](../01-product/research/bibliography.md)). Building compliant from day one is cheaper than retrofitting and covers a launch on either side of that date.

## 2. Roles

The owner's business is the **data fiduciary** (decides why and how data is processed). Hosting, email, media and payment providers are **processors** acting on the business's behalf (register: [third-party services](../07-api-and-integrations/third-party-services.md)). The grievance/privacy contact is to be named (Q-072).

## 3. Data inventory (R1)

| Data | Purpose | Class | Source | Retention (proposed) |
|---|---|---|---|---|
| Name, email, phone | Handle the request, contact the customer | P2 | Request form | While customer active; anonymise after inactivity |
| Appointment details | Schedule and serve | P2 | Form/owner | Per schedule |
| Consultation answers | Quote and prepare the service | **P3** | Form | 12 months after last appointment |
| Reference photos | Same | **P3** | Upload | 30 days after the appointment |
| Consent records | Prove consent | P2 | Form/admin | With the data they cover |
| Owner notes | Serve returning clients | **P3** | Owner | While customer active |
| Analytics | Understand use | None intended | Cookieless events | Aggregate only |

## 4. Principles applied

1. **Notice before collection:** a clear, plain-language notice linked at the form (FR-LEG-001) stating what, why, how long, who processes it, rights and the grievance contact; in English at launch (consider additional languages, Q-004).
2. **Consent vs. other lawful uses:** data a person *voluntarily* provides to request an appointment is expected to fall under the Act's provision for voluntarily provided data for a specified purpose — **to be confirmed by counsel**. Anything beyond the stated purpose — **marketing, publishing photos or testimonials, retaining data longer** — uses **separate, unticked, withdrawable consent** with records (FR-LEG-002).
3. **Minimisation:** no date of birth, no ID numbers, no payment-card data; optional fields marked optional; consultation prompts avoid asking for diagnoses.
4. **Purpose limitation:** reference photos are used only to prepare the service; never for marketing or the portfolio.
5. **Retention and deletion:** scheduled jobs; erasure workflow (UC-07); backups age out within the window stated in the notice.
6. **Security safeguards:** [security overview](security-overview.md).
7. **Rights:** access, correction, erasure and grievance handled through the admin tooling and a public request route (FR-LEG-003); response times to be set in the policy (TBD).
8. **Breach response:** the Rules, as summarised in [S18](../01-product/research/bibliography.md), require informing affected people without delay and reporting to the Data Protection Board — a detailed report within **72 hours**; the [incident runbook](../11-deployment-and-operations/incident-response.md) is built around this. Verify exact wording.
9. **Processors:** contracts/terms reviewed; data location noted; sub-processors known.
10. **No dark patterns in consent:** Accept and Reject equally prominent ([UI guidelines §10](../04-design/ui-ux-guidelines.md)).

## 5. Children

The salon may serve minors. Under the Act, under-18s are children and processing their data needs **verifiable parental or guardian consent**, with restrictions on tracking and targeted advertising ([S21](../01-product/research/bibliography.md)). **Default design:** the *adult* books and is the data subject; the child is identified by first name only if the owner needs it; no child photos are collected or published without a guardian's documented consent; no behavioural tracking. Confirm the approach with counsel and Q-014.

## 6. Cookies, analytics and marketing

Preferred: cookieless, aggregate analytics, so no banner is needed, and the notice says so (Q-065). If any non-essential tracker is introduced, it loads only after consent with equal Accept/Reject. Marketing email/WhatsApp only with explicit opt-in; every message carries an opt-out. The UK/EU cookie-consent notes in [S42](../01-product/research/bibliography.md) do not apply unless UK/EU visitors are targeted.

## 7. Privacy notice checklist

Who we are and how to reach the grievance contact · what we collect and why (per form) · optional vs required · who processes it · how long we keep it · your rights and how to use them · how to withdraw consent · children · security in plain words · changes and version/date.

## 8. Before launch

[ ] Counsel/consultant reviews notice, consent wording, retention and processor terms · [ ] processor list is complete · [ ] erasure and export tested · [ ] breach runbook rehearsed · [ ] consent log shows versions · [ ] no personal data in logs or analytics.
