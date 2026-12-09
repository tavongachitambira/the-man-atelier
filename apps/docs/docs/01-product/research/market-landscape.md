# Market Landscape — India Context and International Observations

> **Purpose:** Establish the external conditions the product must fit (payments, regulation, platform economics) and what can safely be inferred from other markets.
> **Status:** Draft v0.1 · 2026-12-07 · Evidence grades per [method](README.md)
> **Related:** [Competitor analysis](competitor-analysis.md) · [Legal considerations](../../08-security-and-compliance/legal-and-regulatory-considerations.md)

## 1. Scope and assumptions

- **A-001** The business operates in India (INR, IST, Indian law). The brief asks for Indian market evidence and names Razorpay, so this is assumed; city/state are **TBD** (Q-003).
- Nothing below describes the owner's own customers. It describes the environment.

## 2. India: what the evidence supports

### 2.1 Payments are UPI-first (Grade A/B)

| Fact | Source |
|---|---|
| UPI processed **24.72 bn** transactions worth **₹31.13 trillion** in Nov 2026; Oct 2026 was a record **25.47 bn**. | [S15](bibliography.md) |
| UPI carried **86.7%** of payment transactions by volume in the RBI's H1-2026 report. | [S16](bibliography.md) |
| Person-to-merchant payments are ≈ **63%** of UPI volume. | [S17](bibliography.md) |
| Razorpay's standard domestic fee is **2% + 18% GST (2.36%)**, including standard UPI; setup and AMC are zero; settlement typically T+2. | [S13](bibliography.md), [S14](bibliography.md) |

**Implication:** any online payment (deposit or order) must offer UPI as a first-class option, and gateway fees apply even to "free" UPI — the owner's margin model must include ≈ 2.36% on online payments (**Assumption** until the owner's gateway contract is known; Q-040).

### 2.2 Regulation is tightening exactly when this product would launch (Grade A/B)

| Date | Event | Relevance | Source |
|---|---|---|---|
| 30 Nov 2023 | CCPA *Dark Patterns Guidelines* notified: 13 specified patterns incl. false urgency, drip pricing, basket sneaking, confirm-shaming, trick questions. Apply to platforms, **sellers and advertisers**. | UX rules for booking and checkout | [S22](bibliography.md), [S23](bibliography.md) |
| Aug 2026 | CCPA penalised nine platforms for dark patterns. | Enforcement is active, not theoretical | [S24](bibliography.md) |
| 13–14 Nov 2025 | DPDP Rules 2025 notified; phased commencement. | Consent, notice, retention, breach duties | [S19](bibliography.md), [S20](bibliography.md) |
| 13 Nov 2026 | Consent-manager provisions commence. | Low relevance | [S18](bibliography.md) |
| **1 Jan 2027** | E-Commerce Amendment Rules 2026 take effect: "prior price" (30-day lowest) shown with any price-reduction claim; sellers' name on invoices; dark-pattern compliance with yearly self-audit and displayed certificate; inventory entities show best-before/use-before date. | Store (R2) and discount features | [S27](bibliography.md) *(secondary — verify)* |
| **13 May 2027** | Core DPDP duties begin: notice, consent, safeguards, breach reporting, retention, children's data (verifiable parental consent under 18). | Everything that collects customer data | [S18](bibliography.md), [S21](bibliography.md) |

**Implication:** the product will launch *inside* the new regime. Compliance is a design input from day one (privacy notice, consent records, minimal data, deletion, breach runbook, honest pricing and urgency UI), not a post-launch patch. See [privacy](../../08-security-and-compliance/privacy-and-data-protection.md).

### 2.3 India-first salon software already exists and is cheap (Grade C)

Listed prices start around ₹799/month ([S09](bibliography.md)); free "Lite" tiers exist ([S10](bibliography.md)). Marketplace commissions of the Fresha/Treatwell type are a US/UK/EU phenomenon in the evidence collected; **whether those marketplaces take commission in India was not verified**.

**Implication:** a custom build cannot be justified on *price* alone. The justification must be brand, owner-approval workflow, integrated commerce and data ownership. See [business model](../business-model.md) (build vs buy).

## 3. International observations (not representative of India)

| Observation | Grade | Design hint (not a prediction) |
|---|---|---|
| Global booking platforms monetise with subscription **plus** marketplace commission on new clients **plus** card fees; commissions reported at 20% (Fresha) and 35% (Treatwell, competitor-reported). [S02](bibliography.md), [S07](bibliography.md) | C | Owning the booking channel avoids commission; the price of that is acquiring clients yourself (local SEO, Google profile, social). |
| Shoppers abandon for hidden costs (≈ 39–48% across survey waves) and forced accounts (≈ 18–25%). US surveys. [S28](bibliography.md)–[S30](bibliography.md) | A/B | Show total price early; allow guest flows. Re-validate with Indian analytics after launch. |
| Vendors report 10–15% no-shows and 29% fewer no-shows with deposits (self-reported, non-India). [S31](bibliography.md)–[S33](bibliography.md) | C | Deposits are a plausible lever, but evidence is weak and the Indian effect is unknown. Defer; design for it. |
| Independent-stylist sites are commonly Squarespace/Wix with an embedded third-party booking widget and a small curated shop. [S35](bibliography.md) | C | The differentiator is an integrated experience, not another template. |

## 4. Gaps to close with primary research

1. Owner interview: volumes, current booking channel, pain points, peak seasons (Q-060, Q-042).
2. 10–15 short customer conversations or a poll: how they find and book today, what stops them (Q-054).
3. Google Business Profile / Instagram / WhatsApp analytics, if they exist.
4. A mobile screenshot audit of 6–8 local competitor sites.
