# User Journeys

> **Purpose:** End-to-end journeys for customers and the owner, with the failure scenarios that the happy path hides.
> **Status:** Draft v0.1 · 2026-12-07 · Hypothesis-based (no primary research). Emotions are design assumptions, not findings.
> **Related:** [Personas](user-personas.md) · [Use cases](use-cases.md) · [Page specifications](../04-design/page-specifications.md)

## 1. Customer journeys

| ID | Journey | Key steps | Risk / pain | Edge cases and failures | Design response |
|---|---|---|---|---|---|
| J-C01 | Discover the business | Search / social / referral → home | Generic look; slow load; unclear who/where | Wrong city; link preview broken | Strong first screen, social images, local SEO, speed budget |
| J-C02 | Explore the portfolio | Gallery → filter → open item | Too few photos; no hair-type match | Slow images; no alt text | Filters by style/hair type; responsive images; consented before/after |
| J-C03 | Compare services and prices | Services → category → detail | Price unclear; jargon | Price depends on hair length; consultation-only service | Price type + factors; plain language; "confirmed at approval" |
| J-C04 | Choose a service | Detail → "Is this right for me?" → (R3 finder) | Wrong pick | Multiple services | Suitability text; 1–3 services per request |
| J-C05 | Request an appointment | Form → times → details → review → submit | Long form; fear of commitment | Slot taken; validation errors; upload fails; spam block | ≤ 4 steps; inline help; keep data; honest "not confirmed" |
| J-C06 | Wait for approval | Confirmation screen → email → manage link | Silence; "did it work?" | Email in spam; no reply | Stated window; instant ack; status page; expiry notice |
| J-C07 | Receive confirmation or rejection | Email → manage page | Rejection feels cold | Alternatives proposed; estimate changed | Kind copy; alternatives with one tap; change shown plainly |
| J-C08 | Reschedule or cancel | Manage link → action | Fear of penalties | After cut-off; token lost | Policy shown; link re-send by email; owner contact path |
| J-C09 | Purchase hair products (R1 showcase → R2) | Product → details → reserve/cart | Unsure of fit | Out of stock; variant unavailable | Hair-type tags; stock honesty; reserve-for-pickup |
| J-C10 | Complete checkout (R2) | Cart → details → pay → confirm | Surprise costs; forced account | Payment fails; double-click; UPI app switch interrupts | Total before payment; guest checkout; idempotency; clear retry |
| J-C11 | Track an order (R2) | Email → order page | Uncertainty | Delayed shipment; wrong address | Status page; support contact; grievance contact |
| J-C12 | Leave a review (R3) | Post-visit email → rating | Effort | Fake-review risk | Verified link only; short form |
| J-C13 | Return for another appointment | Reminder / link → rebook | Re-entering details | Changed hair goals | Prefill from previous (with consent); R3 nudges |

## 2. Owner journeys

| ID | Journey | Key steps | Risk / pain | Edge cases and failures | Design response |
|---|---|---|---|---|---|
| J-O01 | Access the admin | Open site → sign in with passkey/TOTP | Lockout; phishing | Lost phone; no signal | Recovery codes stored offline; session policy; clear errors |
| J-O02 | Review requests | Alert → inbox → request | Missed alert; information overload | Many pending; spam | Oldest first; verified badge; SLA colour + label (not colour alone) |
| J-O03 | Approve or reject | Open request → adjust → decide | Mistakes under time pressure | Overlap; request expired; two devices | Atomic check; clear conflict view; undo window for *cancel* only |
| J-O04 | Manage availability | Hours → exceptions → holidays | Forgetting time off | Short-notice closure with approved bookings | Block creation warns about affected appointments; bulk notify |
| J-O05 | Update services and prices | Services → edit → save | Inconsistent copies | Price change with pending requests | Single source; pending keep their shown estimate |
| J-O06 | Add and update products (R2) | Product → variants → images → declarations | Missing mandatory fields | Expired batch | Required fields; expiry warnings |
| J-O07 | Manage stock (R2) | Receive → adjust → batch/expiry | Counting errors | Oversell attempt | Atomic decrement; low-stock alert |
| J-O08 | Process orders (R2) | New order → pack → ship/pickup → status | Fulfilment errors | Payment mismatch; return request | Status controls; reconciliation view |
| J-O09 | Manage customers | Record → history → notes → consent | Over-collecting data | Erasure request; minor's data | Minimal fields; retention rules; export/erase tools |
| J-O10 | Respond to enquiries | Contact form / WhatsApp → reply | Scattered channels | Abusive message | One inbox routine; templates (R3/R4) |
| J-O11 | Review performance | Dashboard weekly | Vanity metrics | Little data | Few measures that map to [goals](../01-product/goals-and-success-metrics.md) |

## 3. Failure scenarios to test explicitly

Customer's email provider rejects mail · owner offline for a day (requests expire; owner digest on return) · owner approves on two devices at once · stale form submits a taken slot · a customer submits ten requests · manage link forwarded to someone else · payment succeeds but browser closes (R2) · refund requested after the cut-off (R2) · photo upload of a non-image · a minor's parent books for a child (see [privacy](../08-security-and-compliance/privacy-and-data-protection.md)).
