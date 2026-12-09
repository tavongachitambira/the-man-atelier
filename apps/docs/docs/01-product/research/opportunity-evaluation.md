# Opportunity Evaluation — Ideas Beyond the Brief

> **Purpose:** Decide which additional ideas deserve a place, using explicit criteria, and say no clearly where they do not.
> **Status:** Draft v0.1 · 2026-12-07 · Scores are **judgement, not data**; owner validation required
> **Related:** [Feature list](../feature-list.md) · [Roadmap](../roadmap.md) · [Customer problems](customer-problems.md)

## 1. Scoring rubric

Each criterion is scored 1–5. **Value** = Customer value (CV) + Business value (BV), range 2–10 (higher is better). **Cost-to-carry** = Development (DC) + Operations (OC) + Risk (RK), range 3–15 (higher is worse; Cost money is folded into DC/OC). **Ratio** = Value ÷ Cost-to-carry. This is a lightweight *RICE-like* approach: true RICE needs measured reach, which does not exist yet (see [roadmap](../roadmap.md) for why MoSCoW is the release framework and this ratio only orders within a tier).

## 2. Evaluation

| ID | Idea | CV | BV | DC | OC | RK | Ratio | Verdict |
|---|---|---|---|---|---|---|---|---|
| O-01 | Consultation form before appointment | 5 | 5 | 2 | 1 | 1 | 2.5 | **R1** |
| O-02 | Reference image uploads | 4 | 4 | 3 | 2 | 3 | 1.0 | **R1 (Should)** — needs upload safeguards |
| O-03 | Hair preparation guides (per service) | 4 | 3 | 1 | 1 | 1 | 2.3 | **R1** |
| O-04 | Automated reminders | 4 | 5 | 2 | 1 | 1 | 2.3 | **R1** |
| O-05 | "Reserve for pickup / add to my appointment" for products | 3 | 4 | 2 | 2 | 1 | 1.4 | **R2** — bridges to full store without shipping |
| O-06 | Owner counter-offer (alternative times) | 4 | 4 | 3 | 1 | 2 | 1.3 | **R1 (Should)** |
| O-07 | Rule-based service finder quiz | 3 | 3 | 2 | 1 | 1 | 1.5 | **R3** |
| O-08 | Hair-type / preference profile | 3 | 3 | 2 | 2 | 3 | 0.9 | **R3** — only with consent and minimal fields |
| O-09 | Rebooking reminders | 3 | 4 | 2 | 1 | 2 | 1.4 | **R3** |
| O-10 | Product recommendations by service/bundles | 3 | 4 | 3 | 2 | 1 | 1.2 | **R3** |
| O-11 | Promotions and discount codes | 2 | 3 | 3 | 2 | 3 | 0.6 | **R3 (Could)** — "prior price" display rule applies from Jan 2027 ([S27](bibliography.md)) |
| O-12 | Trusted-client auto-approve (hybrid booking) | 4 | 4 | 2 | 1 | 2 | 1.6 | **R4** — needs history first |
| O-13 | Loyalty / rewards | 2 | 3 | 4 | 3 | 3 | 0.5 | **Defer** — no evidence of demand |
| O-14 | Referral programme | 2 | 3 | 3 | 3 | 3 | 0.6 | **Defer** |
| O-15 | Gift cards | 2 | 3 | 4 | 4 | 4 | 0.4 | **Defer** — liability accounting and possible payment-instrument rules **not researched** |
| O-16 | Deposits for selected services | 3 | 4 | 4 | 3 | 3 | 0.7 | **R3, owner-gated (Q-023)** — design the state now |
| O-17 | WhatsApp Business API messaging | 4 | 4 | 4 | 3 | 3 | 0.9 | **R3** — MVP uses click-to-chat links; API needs provider, template approval and costs (unverified) |
| O-18 | PWA install + web push for owner | 3 | 4 | 3 | 2 | 3 | 0.9 | **R3** |
| O-19 | Verified reviews (post-visit/purchase) | 4 | 4 | 3 | 2 | 2 | 1.1 | **R3** |
| O-20 | Waitlist | 2 | 3 | 3 | 2 | 2 | 0.7 | **R4** |
| O-21 | Face-shape "hairstyle recommender" (AI) | 2 | 2 | 5 | 3 | 5 | 0.3 | **Reject** — see §3 |
| O-22 | Customer-facing AI chatbot | 2 | 2 | 4 | 3 | 4 | 0.4 | **Reject for now** — see §3 |

## 3. AI: use cases, costs, limits, risks

| Use case | Real benefit? | Cost / limits | Risk | Decision |
|---|---|---|---|---|
| Customer chatbot for FAQs/prices | Low — a solo stylist's FAQ volume is small and an FAQ page plus WhatsApp covers it | Per-token API cost; needs grounding in the live catalogue; ongoing monitoring | Wrong price, policy or availability statements are the business's own statements; consumer-complaint exposure (reasoned, not sourced) | **Reject for now.** Revisit if enquiry volume proves high. |
| Face-shape hairstyle recommender | Novelty | Needs face images (personal data of customers, children possible); accuracy and bias are unproven | Privacy (DPDP, under-18 rule [S21](bibliography.md)); misleading claims | **Reject.** A rule-based quiz (O-07) delivers the useful part. |
| Owner-side drafting (reply suggestions, alt-text for portfolio images) | Medium — saves owner time | Small cost; human must approve every output | Low if never auto-sent | **R4 candidate**, human-in-the-loop only. |
| Semantic product search | Low at small catalogue size | — | — | Not needed. |

## 4. Principle applied

*A feature earns a place only if a named problem ([P-xx](customer-problems.md), [B-xx](business-problems.md)) needs it and the owner can operate it.* Popularity in other platforms is not a reason.
