# Business Model, Cost Envelope and Build-vs-Buy

> **Purpose:** Show how the platform supports the two revenue streams, what it costs to run, and whether building is the right call.
> **Status:** Draft v0.1 · 2026-12-07 · **No owner financials are known.** Only verified fee structures are quantified
> **Related:** [Competitor analysis](research/competitor-analysis.md) · [Roadmap](roadmap.md) · [Open questions](../00-start-here/open-questions.md)

## 1. Revenue streams the platform supports

| Stream | How the platform helps | Platform-side costs |
|---|---|---|
| **Hairstyling services** | More completed appointments; fewer no-shows; owner time saved | Hosting/tools; email; (later) payment fees on deposits |
| **Haircare products** | Showcase (R1) → reserve (R2) → full checkout (R2) | Gateway fee, shipping, packaging, returns, stock holding |
| **Indirect** | Repeat visits via reminders (R3); product pull-through from services | Messaging costs (R3) |

Prices, margins, volumes and product range are **TBD** (Q-010, Q-030, Q-041).

## 2. Cost envelope

| Component | Known cost basis | Status |
|---|---|---|
| Online payment gateway | Razorpay standard domestic **2% + 18% GST = 2.36%**; zero setup/AMC; T+2 settlement; promotional waivers for new merchants exist ([S13](research/bibliography.md), [S14](research/bibliography.md)) | Verified (vendor). On a ₹1,000 online payment ≈ ₹23.60 in fees. Applies even to UPI. |
| Shopify alternative (for comparison) | Basic ₹1,994/month (₹1,499 yearly) + 2% third-party fee; ≈ 4.36% all-in with a 2% gateway ([S11](research/bibliography.md), [S12](research/bibliography.md)) | Verified (vendor calc) |
| Niche booking SaaS (alternative) | From ≈ ₹799/month listed ([S09](research/bibliography.md)) | Vendor-reported |
| Domain, hosting, database, email, media/CDN, monitoring, error tracking | — | **TBD at decision time** (not verified in this pass; see [ADR-0012](../05-architecture/adr/0012-hosting-and-environments.md)) |
| SMS / WhatsApp API | — | **Not verified**; MVP avoids both |
| **Developer time and maintenance** | Largest real cost. Patching is non-optional: the 2025 React Server Components RCE needed urgent upgrades and a second round after an incomplete fix ([S38](research/bibliography.md), [S39](research/bibliography.md)) | Owner must budget ongoing maintenance (Q-064) |

## 3. Unit-economics worksheet (fill when data exists)

```
Service margin per appointment  = price − (consumables + time cost)   # owner supplies
Online payment margin            = price × (1 − 0.0236) − costs        # if paid online
No-show loss per month           = no_show_rate × appointments × avg_price
Platform payback (months)        = build_and_setup_cost / (extra_margin_per_month + saved_owner_hours × value_of_hour)
```
No numbers are filled here on purpose: none were provided and none were found that apply to this business.

## 4. Build vs buy vs hybrid

| Option | Speed | Brand control | Approval workflow | One system for services + products | Ongoing cost | Fit |
|---|---|---|---|---|---|---|
| 1. Niche tool + simple site ([S08](research/bibliography.md)) | Fastest | Low–medium | Depends on vendor (unverified) | No | Low fixed fee | Best if only speed matters |
| 2. Booking SaaS + Shopify store | Fast | Medium | Depends on vendor | No (two systems) | Fixed fees + ≈ 4.36% per online sale | Pragmatic for commerce-heavy cases |
| **3. Custom integrated platform (this brief)** | Slowest | **Highest** | **Native** | **Yes** | Hosting + developer time | Right if the four differentiators matter |
| 4. Hybrid: custom brand + approval booking now; hosted store later | Medium | High | Native | Partly | Mixed | Fallback if R2 operations prove heavy |

**Recommendation:** proceed with **3**, phased so that **4** remains a viable exit at the R2 gate. **What would change it:** answers to [Q-070](../00-start-here/open-questions.md) (what the owner truly values), the owner's weekly developer budget (Q-060), and measured product demand (Q-030).

## 5. Commercial risks

Time-to-launch vs seasonal peaks (Q-060) · commission-free model needs the owner to bring traffic (local SEO, Google profile, Instagram) · fee changes by vendors · compliance cost of selling goods online from 2027 ([market landscape](research/market-landscape.md) §2.2). See [risk register](risk-register.md).
