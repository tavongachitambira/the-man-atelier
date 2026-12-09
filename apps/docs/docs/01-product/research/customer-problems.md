# Customer Problem Register

> **Purpose:** List the customer problems the product could solve, grade the evidence honestly, and tie each to a solution and a measure.
> **Status:** Draft v0.1 · 2026-12-07 · No primary customer research yet — see [limits](README.md)
> **Related:** [Business problems](business-problems.md) · [Feature list](../feature-list.md) · [Goals and metrics](../goals-and-success-metrics.md)

**Reading guide.** *Status* is one of: **Evidenced** (external source supports the mechanism), **Plausible** (sound domain reasoning, no source found — validate), **Parked** (real but not worth building for yet). Each entry gives the eight required fields: problem · who · why · impact · evidence · solution · outcome · measure. Solutions reference [feature IDs](../feature-list.md). Evidence is never presented as proof about *this* business's customers.

## Summary

| ID | Problem | Status | Grade | Release |
|---|---|---|---|---|
| P-01 | Unexpected or unclear total cost | Evidenced | A/B | R1 |
| P-02 | Not knowing which service to choose | Plausible | H | R1 → R3 |
| P-03 | Final price and duration depend on hair, not on the menu | Plausible | H | R1 |
| P-04 | Hard to see when the stylist is free | Plausible | H | R1 |
| P-05 | Waiting for an approval with no feedback | Plausible (specific to approval model) | H | R1 |
| P-06 | Not enough proof of the stylist's work | Plausible | C | R1 |
| P-07 | Unclear preparation requirements | Plausible | H | R1 |
| P-08 | Cancelling or rescheduling is awkward; policy unclear | Plausible | C | R1 |
| P-09 | Deposit and payment terms unclear or surprising | Evidenced (regulatory) | A/B | R1 → R2 |
| P-10 | Silence after booking | Plausible | C | R1 |
| P-11 | Unsure a product suits their hair | Plausible | H | R2 |
| P-12 | Forced account creation and long checkout | Evidenced (US) | A | R2 |
| P-13 | Unclear delivery, returns, refunds | Evidenced (regulatory) | A/B | R2 |
| P-14 | Poor phone experience | Plausible (India mobile-first not verified) | H | R1 |
| P-15 | Inaccessible interfaces | Plausible / standards-based | R | R1 |
| P-16 | Manipulative UI erodes trust | Evidenced (regulatory) | A/B | R1 |

## Detail

### P-01 Unexpected or unclear total cost
- **Who · why:** First-time clients and shoppers. Costs appear late (fees, deposits, shipping, add-ons).
- **Impact:** Abandonment and distrust. In US surveys extra costs were the leading reason for abandoned checkouts (≈ 39–48% across waves) [S28](bibliography.md), [S30](bibliography.md). In India, hiding price elements is the specified dark pattern "drip pricing" [S22](bibliography.md).
- **Evidence:** A (Baymard, US) / A (CCPA guidelines, India).
- **Solution:** Show price type (fixed/from/range), factors, deposit and cancellation terms *before* the request is submitted; total (incl. shipping/tax) in the cart before payment. F-PUB-03, F-BKG-01, F-COM-01.
- **Outcome · measure:** Fewer "surprise" disputes and abandoned requests. Measure: abandonment between "review" and "submit"; complaints mentioning price (target set after baseline).

### P-02 Not knowing which service to choose
- **Who · why:** New clients unfamiliar with salon terminology (balayage, gloss, keratin) and unsure what they need.
- **Impact:** Wrong bookings, longer back-and-forth, drop-off.
- **Evidence:** H (no source; typical of consultative services).
- **Solution:** Plain-language service pages with "good for / not for"; consultation questionnaire; later a rule-based finder. F-PUB-04, F-BKG-03, F-PUB-11.
- **Outcome · measure:** Fewer requests needing re-scoping. Measure: share of approved requests where the owner changed the service or duration.

### P-03 Final price and duration depend on hair, not on the menu
- **Who · why:** Clients with long, thick or previously treated hair; menu prices cannot capture this.
- **Impact:** Quotes that change at the chair; calendar overruns (an owner-side cost).
- **Evidence:** H. Some vendor tools reportedly handle processing/wait time in colour services (not verified in this pass), which would suggest the need is recognised, not that it is large.
- **Solution:** "From" prices with named factors; consultation answers and optional photos; **owner may adjust price estimate and duration at approval**, re-checked against the calendar. F-BKG-03, F-BKG-04, F-ADM-02.
- **Outcome · measure:** Approved estimate matches final bill. Measure: variance between approved and final price/duration.

### P-04 Hard to see when the stylist is free
- **Who · why:** Everyone; availability lives in the owner's head or calendar.
- **Impact:** Slow enquiries, lost bookings.
- **Evidence:** H.
- **Solution:** Indicative availability on the request form (with a clear "not confirmed until approved" label). F-BKG-02.
- **Outcome · measure:** Request submitted for a free slot. Measure: share of requests approved at the first-choice time.

### P-05 Waiting for an approval with no feedback
- **Who · why:** Every requester; approval is manual and the owner is often with a client.
- **Impact:** The biggest structural risk of the approval model: clients may book elsewhere while waiting.
- **Evidence:** H (product-specific). Instant-confirmation marketplaces set the expectation [S02](bibliography.md), [S04](bibliography.md).
- **Solution:** State the reply window up front; instant acknowledgement; status page; owner alerts with one-tap review; reminders; expiry with a graceful message; later trusted-client auto-approve. F-BKG-05, F-BKG-09, F-NTF-02, F-BKG-12.
- **Outcome · measure:** Median time-to-decision; share of requests decided within the promised window (**TBD target**, Q-020).

### P-06 Not enough proof of the stylist's work
- **Who · why:** New clients choosing a stylist on trust. Portfolio and booking are the core of competitor sites [S35](bibliography.md).
- **Impact:** Hesitation; reliance on Instagram or word of mouth.
- **Evidence:** C.
- **Solution:** Portfolio by style and hair type; before/after with **documented client consent**; curated testimonials; later verified reviews. F-PUB-05, F-PUB-06, F-PUB-10, F-COM-08.
- **Outcome · measure:** Portfolio-to-request conversion.

### P-07 Unclear preparation requirements
- **Who · why:** Clients for colour/chemical services; instructions live in conversation.
- **Impact:** Delays, rebooking, dissatisfaction.
- **Evidence:** H.
- **Solution:** Per-service preparation text in the confirmation email and status page. F-PUB-04, F-NTF-01.
- **Outcome · measure:** Fewer day-of surprises (owner-reported).

### P-08 Cancelling or rescheduling is awkward; policy unclear
- **Who · why:** Returning clients; changes are done by chat.
- **Impact:** Calendar gaps, disputes.
- **Evidence:** C (vendors treat visible windows as standard) [S34](bibliography.md).
- **Solution:** Self-service manage link; policy shown before submission; reschedule as a *linked new request* so the original slot is kept until the new one is approved. F-BKG-06, F-BKG-07.
- **Outcome · measure:** Share of changes made via the link; late cancellations.

### P-09 Deposit and payment terms unclear or surprising
- **Who · why:** Clients of long or high-value services.
- **Impact:** Distrust; disputes; regulatory exposure when terms appear late (drip pricing) [S22](bibliography.md).
- **Evidence:** A/B for the regulatory angle; deposit *effectiveness* is C and unverified for India [S31](bibliography.md)–[S33](bibliography.md).
- **Solution:** MVP: no online deposit; policy and any in-person deposit shown before submit. Design the state machine for a deposit step. F-BKG-11 (later).
- **Outcome · measure:** No-show rate (baseline TBD); dispute count.

### P-10 Silence after booking
- **Who · why:** All clients; confirmations and reminders are manual.
- **Impact:** No-shows; uncertainty.
- **Evidence:** C (vendors report reminders cut no-shows; unverified) [S34](bibliography.md).
- **Solution:** Acknowledgement, decision, reminder emails; add-to-calendar file. F-NTF-01, F-NTF-03, F-BKG-10.
- **Outcome · measure:** No-show and late-cancel rates.

### P-11 Unsure a product suits their hair
- **Who · why:** Shoppers without expert guidance; hair type matters.
- **Impact:** Low conversion, returns.
- **Evidence:** H.
- **Solution:** Hair-type tags, ingredients, usage, "recommended after this service", easy "ask the stylist". F-CAT-01, F-COM-11.
- **Outcome · measure:** Product page → cart rate; return rate.

### P-12 Forced account creation and long checkout
- **Who · why:** First-time shoppers; accounts demanded early.
- **Impact:** ≈ 18–25% of US abandoners cited forced accounts in different survey waves [S28](bibliography.md)–[S30](bibliography.md).
- **Evidence:** A (US).
- **Solution:** Guest checkout and guest booking requests; optional account after completion. F-COM-02, F-BKG-01, F-ACC-01.
- **Outcome · measure:** Checkout completion; share of guest orders that later claim an account.

### P-13 Unclear delivery, returns, refunds
- **Who · why:** Online shoppers; policies buried.
- **Impact:** Distrust; and in India, e-commerce entities must show return/refund/delivery information and a grievance officer [S25](bibliography.md), [S27](bibliography.md).
- **Evidence:** A/B.
- **Solution:** Policy summary on product and cart pages; grievance contact in footer. F-LEG-04, F-COM-04, F-COM-06.
- **Outcome · measure:** Policy-related support questions.

### P-14 Poor phone experience
- **Who · why:** Phone-first visitors. India is UPI/mobile-payment heavy [S15](bibliography.md)–[S17](bibliography.md), which supports but does not prove phone-first browsing.
- **Impact:** Lost conversions.
- **Evidence:** H.
- **Solution:** Mobile-first design; sticky booking CTA; bottom sheets for pickers; 44 px targets. F-PLT-04, [UI/UX guidelines](../../04-design/ui-ux-guidelines.md).
- **Outcome · measure:** Mobile conversion vs desktop; Core Web Vitals on mobile.

### P-15 Inaccessible interfaces
- **Who · why:** Keyboard, screen-reader, low-vision and older users.
- **Impact:** Exclusion; SEO and legal-risk side effects.
- **Evidence:** R (WCAG 2.2). Indian legal obligation for a private site was **not verified**.
- **Solution:** WCAG 2.2 AA baseline. F-PLT-04.
- **Outcome · measure:** Automated + manual audit pass; zero blocking defects at launch.

### P-16 Manipulative UI erodes trust
- **Who · why:** All users; countdowns, scarcity badges and pre-ticked add-ons are common conversion tactics.
- **Impact:** Complaints and penalties; CCPA has penalised nine platforms and applies to sellers too [S22](bibliography.md), [S24](bibliography.md).
- **Evidence:** A/B.
- **Solution:** Design rule: no false urgency, no basket sneaking, no confirm-shaming, no trick questions; honest availability language. [Design principles](../../04-design/design-principles.md).
- **Outcome · measure:** Dark-pattern checklist passes in design review and QA.
