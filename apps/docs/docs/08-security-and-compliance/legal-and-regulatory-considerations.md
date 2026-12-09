# Legal and Regulatory Considerations (India)

> **Purpose:** Map the laws and rules that touch this product to features and actions, with an honest verification status for each.
> **Status:** Draft v0.1 · 2026-12-07 · **Orientation only — not legal, tax or accounting advice.** Several rows rest on secondary sources or are unverified; a qualified professional must confirm before launch and again before R2.
> **Related:** [Market landscape §2.2](../01-product/research/market-landscape.md) · [Privacy](privacy-and-data-protection.md) · [Open questions](../00-start-here/open-questions.md)

| Area | What it covers | Relevant when | Obligations noted in sources | Verification | Action |
|---|---|---|---|---|---|
| **DPDP Act 2023 + Rules 2025** | Personal data: notice, consent, safeguards, breach reporting, children, rights | R1 (any personal data) — core duties from 13 May 2027 | Notice and consent; security safeguards; breach: inform individuals without delay, detailed report to the Board within 72 h; verifiable parental consent for under-18s ([S18](../01-product/research/bibliography.md)–[S21](../01-product/research/bibliography.md)) | Secondary (law-firm/news/PIB summary) | Counsel review of notice, consent, retention, processors; [privacy doc](privacy-and-data-protection.md) |
| **CCPA Dark Patterns Guidelines 2023** | 13 specified deceptive UI practices; apply to platforms, advertisers, sellers | R1 UI and R2 checkout | No false urgency, basket sneaking, confirm-shaming, drip pricing, etc.; enforcement against nine platforms in Aug 2026 ([S22](../01-product/research/bibliography.md)–[S24](../01-product/research/bibliography.md)) | Secondary + news | Design review gate ([UI guidelines §10](../04-design/ui-ux-guidelines.md)) |
| **Consumer Protection (E-Commerce) Rules 2020** | Duties of e-commerce entities, incl. **inventory** e-commerce entities selling their own goods; grievance officer; disclosures | R2 store (and any online sale) | Grievance officer and information disclosures ([S25](../01-product/research/bibliography.md), [S26](../01-product/research/bibliography.md)) | Rules text + commentary | Confirm applicability to a small own-stock seller; show seller details and grievance contact |
| **E-Commerce Amendment Rules 2026** (in force 1 Jan 2027) | Prior-price display for reductions; seller name on invoices; dark-pattern compliance with yearly self-audit and displayed certificate; best-before/use-before date for inventory entities | R2 | As summarised in [S27](../01-product/research/bibliography.md) | **Secondary only** | Read the Gazette notification; confirm which duties apply to a small seller; add `expiry/best-before` data and prior-price logic |
| **Legal Metrology (Packaged Commodities) Rules** | Mandatory declarations on pre-packed goods; e-commerce listing declarations | R2 product pages | Declarations (e.g. MRP, net quantity, manufacturer/importer, country of origin) — **detail not verified here** | **Not verified** | Counsel/consultant checklist before R2; data model has `declarations` and MRP fields |
| **Cosmetics regulation** (Drugs and Cosmetics Act / Cosmetics Rules) | Quality, labelling, licensing of cosmetics | R2, especially **own-label** products | Resale of licensed products vs own manufacture have very different duties — **not verified** | **Not verified** | Decide resale vs own label (Q-031); professional advice |
| **Advertising claims** (misleading or unsubstantiated claims; sector self-regulation) | Product copy such as "stops hair fall" | R1 showcase, R2 | **Not verified**; CCPA rules also address misleading advertisements | **Not verified** | Claims checklist; owner approves copy (Q-036); avoid therapeutic claims |
| **GST** | Tax on services and goods; registration; invoices; rates | R1 (services pricing text), R2 (invoices) | Rate on salon services and registration thresholds **not verified** (rates changed in recent years) | **Not verified** | Owner's CA confirms registration, rates, invoice format (Q-002, Q-035) |
| **Payments** | Gateway acts as the regulated payment aggregator; card data handling | R2 | Use hosted checkout; do not store card data | Not re-verified | Confirm with provider; [payment security](payment-security.md) |
| **IT Act and existing data rules** | Interim data-protection rules until DPDP provisions commence | Now → May 2027 | Transition described in commentary | Not verified | Counsel to confirm interim position |
| **Intellectual property and publicity** | Photos, fonts, music, templates; clients' images | R1 | Licences and written releases | General | Keep licences; releases for client photos (Q-052) |
| **Accessibility** | WCAG 2.2 AA target; Indian legal duty for private sites **not verified** | R1 | — | Not verified | Treat as quality and risk-reduction ([accessibility](../04-design/accessibility-guidelines.md)) |
| **UK/EU rules** (company-number display, cookie consent) in [S42](../01-product/research/bibliography.md) | Only if UK/EU users or a UK entity are involved | Only then | — | N/A | Not applicable by default; revisit if the audience changes |

## Adapting "The 20 Checks" legal notes to India

| 20-check item | UK/EU note in the guide | India adaptation here |
|---|---|---|
| Real contact address | Show registered company name, number, address | Show business name, address, contact, **grievance contact**, GSTIN if registered (R2: seller details) |
| Privacy policy | Draft from what the site collects | Same, aligned to DPDP notice content |
| Terms page | Refunds, liability | Same; add shipping/returns in R2 |
| Cookie banner | Consent before tracking (UK/EU) | No Indian cookie-banner mandate was found; DPDP notice/consent governs personal data. Prefer cookieless analytics; if any tracker is used, consent with equal Accept/Reject |

## Pre-launch professional review (owner action)

[ ] Notice and consent wording · [ ] retention periods · [ ] processors list · [ ] children's data approach · [ ] E-commerce duties and declarations (before R2) · [ ] GST position and invoices · [ ] product-claims policy · [ ] cancellation/no-show and refund terms.
