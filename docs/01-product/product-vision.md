# Product Vision, Positioning and Principles

> **Purpose:** State why this product should exist, who it serves, how it is positioned, and the principles that settle design arguments.
> **Status:** Draft v0.1 · 2026-12-07 · **Proposed** — awaiting owner confirmation (Q-001, Q-070)
> **Related:** [Product overview](product-overview.md) · [Competitor analysis](research/competitor-analysis.md) · [Goals](goals-and-success-metrics.md)

## 1. Problem statement

An independent stylist's reputation is visual and personal, but the path from "I like this work" to "I have an appointment" runs through Instagram DMs, calls and memory, and the path to buying the products the stylist recommends does not exist online. Clients cannot see prices, availability or policies clearly ([P-01](research/customer-problems.md), [P-04](research/customer-problems.md)); the owner cannot see or control a calendar of pending requests while working ([B-01](research/business-problems.md), [B-03](research/business-problems.md)). Marketplaces solve part of this by taking a commission and diluting the brand ([competitor analysis](research/competitor-analysis.md) §3).

## 2. Vision and mission

- **Vision:** A hair studio whose website is as considered as its work: you see the craft, understand the price, request a time in minutes, and are looked after afterwards.
- **Mission:** Give an independent stylist an owned, premium digital home that turns attention into confirmed appointments and, later, product sales — without marketplace fees and without making the owner an administrator.

## 3. Target customers (hypotheses — validate, Q-054)

| Segment | Need | Primary entry |
|---|---|---|
| New local clients | Trust the work, understand price, low-friction first request | Search/Instagram → portfolio → request |
| Returning clients | Fast rebooking, easy changes, reminders | Link in email/WhatsApp → manage/rebook |
| Product shoppers | Know what suits their hair; buy confidently | Product page → cart/reserve (R2) |
| Event/bridal clients (if offered — Q-026) | Reliable, planned service | Consultation-led request |

The owner is a **customer of the platform too**: the admin must be usable on a phone between clients (Q-042).

## 4. Positioning options evaluated

| Option | Fit to the two revenue streams | Trust | Effort / ops | Differentiation | Verdict |
|---|---|---|---|---|---|
| A. Digital brand + portfolio (enquiry form) | Services only | High | Low | Low (many Squarespace/Wix sites) [S35](research/bibliography.md) | Necessary, not sufficient |
| B. Appointment booking platform | Services only | Medium | Medium | Low–medium; SaaS does it for ≈ ₹799/month [S09](research/bibliography.md) | Engine, not identity |
| C. Haircare e-commerce store | Products only | Low without the stylist | **High** (fulfilment, returns, GST, labelling) | Low vs established beauty retailers | Extension, not the lead |
| **D. Integrated brand-led platform** | **Both** | **High** | High if built at once; **manageable if phased** | **High** — expertise sells products, products extend visits | **Recommended** |

**Recommendation (Proposed):** position as **D**, *led by A*, converting through **B**, extended by **C**: a portfolio-first premium brand whose primary action is an approval-based appointment request, with a curated shop that grows from "reserve for my appointment" to full checkout.
**What would change it:** if the owner's product revenue is already larger than services and fulfilment exists (lead with C); or if only speed matters (buy a niche tool, [Q-070](../00-start-here/open-questions.md)).

## 5. Value proposition and differentiators

- **For clients:** see the work, know the price range and rules *before* asking, request without an account, and know when to expect an answer.
- **For the owner:** one calendar and inbox, no double-bookings, no commission, their own customer data.
- **Differentiators:** (1) **approval-first booking designed as a feature**, with a promised reply window, alternatives and conflict handling; (2) honest, dark-pattern-free UI that is also compliant with Indian rules ([S22](research/bibliography.md)); (3) services and products in one customer record; (4) photography-led premium brand rather than a template.

**Positioning statement (draft):** *For clients in [area TBD] who want a stylist they can trust, [Brand TBD] is an independent hair studio whose website lets you see the work, understand the price and request an appointment in minutes — and, over time, shop products curated by the stylist — without marketplace noise.*

## 6. Product principles

1. **Task before decoration** — every screen starts from a user and a primary action ([playbook](../04-design/ui-ux-guidelines.md)).
2. **Honest by default** — no false urgency, hidden costs or pre-ticked extras ([P-16](research/customer-problems.md)).
3. **Owner time is the scarcest resource** — design for one-tap decisions on a phone.
4. **No account to ask** — guests can request and buy; accounts are a convenience ([P-12](research/customer-problems.md)).
5. **Don't build what the owner can't operate** — fulfilment and policies come before checkout code.
6. **Own the data, minimise the data** — collect only what the next step needs; delete on schedule.
7. **Boring, reliable technology** — a modular monolith and managed services before anything clever.
8. **Document the unknown** — `TBD (Q-nnn)` beats a confident guess.

## 7. Objectives (see [goals](goals-and-success-metrics.md) for metrics)

- **Business:** more completed appointments from the site; less owner time per booking; lower no-shows; a product revenue line that does not add unmanageable operations.
- **Customer:** confidence before booking; clarity on cost and rules; a fast, respectful experience on a phone.
