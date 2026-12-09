# Competitor and Alternatives Analysis

> **Purpose:** Understand what existing platforms do, what they cost, where they fall short for an independent hairstylist, and what this product should (and should not) copy.
> **Status:** Draft v0.1 · 2026-12-07 · **Desk-based.** Prices are vendor-reported; no first-hand mobile testing (see [limits](README.md))
> **Related:** [Market landscape](market-landscape.md) · [Business model](../business-model.md) · [Opportunities](opportunity-evaluation.md)

## 1. Platform comparison

| Option | What it is | Cost structure as reported | Strengths | Weaknesses for *this* business | Grade |
|---|---|---|---|---|---|
| **Fresha** | Booking/POS with consumer marketplace | Subscription (reported $19.95 solo, $14.95/member; sources conflict on whether a plan exists) + **20% one-time commission** (min $6) on new marketplace clients + card fees 2.29%+$0.20 in person / 2.79%+$0.20 online ([S01](bibliography.md)–[S04](bibliography.md)) | Low entry cost; discovery; deposits per service | Commission and fees "stack"; brand lives inside a marketplace next to competitors; India terms unverified; no owner-approval-first product story | C |
| **Booksy** | Booking + marketplace | $29.99/month for one user, +$20 per member ([S05](bibliography.md), [S06](bibliography.md)); optional paid promotion (Boost) | Mobile-first for professionals (vendor claim) | Subscription for what a small site could do; marketplace dependence | C |
| **Treatwell** | UK/EU marketplace | Reported 35% on new-client bookings ([S07](bibliography.md), competitor-authored) | Large UK/EU demand | Not an Indian option in the evidence; highest reported commission | C |
| **Square Appointments** | Scheduling bundled with payments | Free solo tier; Plus $49/location; card 2.6%+$0.10 (US) ([S04](bibliography.md), [S06](bibliography.md)) | No marketplace; branded booking page | **India availability not verified** — treated as an international benchmark only | C |
| **Shopify (store)** | Hosted e-commerce | India: Basic ₹1,994/month (₹1,499 yearly) ([S11](bibliography.md)); +2%/1%/0.6% fee on third-party gateways; Shopify Payments unavailable in India ([S12](bibliography.md)) → ≈ 4.36% all-in on Basic with Razorpay (vendor calc) | Fast, proven store, apps | No native owner-approval booking; two systems (store + booking) to keep consistent; per-sale fees | B/C |
| **India-first salon SaaS** (e.g. SalonBoost, MioSalon) | Billing/booking/CRM with UPI, WhatsApp, GST | From ≈ ₹799/month; free "Lite" tiers ([S09](bibliography.md), [S10](bibliography.md)) | Cheap; India features | Built for multi-staff salons and billing; generic brand experience; vendor lock-in | C |
| **bookyour.hair-style niche tools** | One-page site + portfolio + booking + payments for independent hairstylists ([S08](bibliography.md)) | Not captured | Closest to the use case; fastest launch | Template identity; limited commerce; ownership of data and workflow | C |
| **Site builder + embedded booking** (Squarespace/Wix) | DIY brand site with a booking widget | Not captured | Cheap, quick, looks polished ([S35](bibliography.md)) | Two disconnected systems; approval workflow and store depth limited | C |

## 2. What the market does well (worth matching)

- **Portfolio-first pages** with strong photography, then services with prices, then a clear booking button ([S35](bibliography.md)).
- **Service-level configuration:** durations and deposits per service ([S34](bibliography.md)); handling of processing/wait time in colour services is a common need but was not verified for any vendor here.
- **Automated reminders and a visible cancellation policy** — nearly every vendor treats these as table stakes ([S31](bibliography.md)–[S34](bibliography.md)).
- **Embedded booking** inside the brand site so clients are not sent to a third-party page ([S35](bibliography.md)).

## 3. What it does poorly (the gaps)

| Gap | Evidence | Opportunity |
|---|---|---|
| Commission and fee stacking erodes margin for owners who bring their own clients | [S02](bibliography.md), [S03](bibliography.md) | Own-channel booking with no commission |
| Brand dilution inside marketplaces | [S02](bibliography.md) (marketplace competition) | Premium independent brand site |
| Booking and store are separate systems (widget + store) | [S35](bibliography.md) | One customer record across services and products; "add products to my appointment" |
| Generic salon tooling assumes instant confirmation | Vendor feature sets ([S04](bibliography.md)) | First-class **owner-approval** workflow with SLA, alternatives and conflict handling |
| Price transparency for hair-dependent services is rarely modelled (length/thickness) | **H** — not evidenced | "From" pricing + factors + owner-confirmed quote at approval |
| Little India-specific compliance by design | [S22](bibliography.md)–[S27](bibliography.md) show new duties from 2026–27 | Honest-UI and DPDP-ready by design |

## 4. Observation matrix (desk-based; **not** first-hand testing)

| Dimension | Pattern seen across sources | Our stance |
|---|---|---|
| Site structure | Home → services/prices → portfolio → team → booking → contact; optional shop | Adopt; see [IA](../../03-users-and-experience/information-architecture.md) |
| Booking flow | Service → (stylist) → time → details → confirm; instant | Replace "confirm" with **request** and set expectations |
| Pricing transparency | Fixed prices on menus; "from" pricing common | Range + factors + "confirmed at approval" |
| Communication | Email/SMS reminders; messaging add-ons | Email in MVP; WhatsApp deep links now, API later |
| Trust | Photos, reviews, policy pages | Consented photos, verified reviews, grievance contact |
| Mobile | Vendors claim mobile-first | Mobile-first for both public site and owner admin |
| Owner tools | Calendar, clients, POS, reports | Only what a solo owner needs; avoid POS/payroll |

## 5. What we deliberately do not copy

Marketplace listing and commission logic · multi-staff payroll/commission tracking · in-salon POS · "only 2 slots left" urgency widgets (these are specified dark patterns — [S22](bibliography.md)) · mandatory accounts before booking ([S28](bibliography.md)).

## 6. Conclusion

Buying is cheaper and faster for *booking alone*. The case for building rests on four things the owner must confirm they value: (1) an owned, premium brand experience; (2) approval-first booking; (3) one system for services **and** products; (4) zero commission and full data ownership. If the owner values only (2) and speed, a niche tool ([S08](bibliography.md)) plus a simple site is the lower-risk path. This is escalated as **Q-070** and discussed in [business model](../business-model.md).
