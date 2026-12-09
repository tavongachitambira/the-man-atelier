# Goals and Success Metrics

> **Purpose:** Define what "working" means, how each measure is computed and instrumented, and which targets wait for a baseline.
> **Status:** Draft v0.1 · 2026-12-07 · **Business targets are TBD** — no baseline exists
> **Related:** [Vision](product-vision.md) · [Non-functional requirements](../02-requirements/non-functional-requirements.md) · [Quality gates](../09-testing-and-quality/quality-gates.md)

## 1. Objectives

| Objective | Owner-visible outcome |
|---|---|
| G-1 Convert attention into appointments | More approved-and-completed appointments originating from the site |
| G-2 Reduce owner admin effort | Less time per request; no double-bookings |
| G-3 Reduce lost revenue | Lower no-show and late-cancel rates |
| G-4 Build trust | Higher portfolio→request conversion; low complaint rate |
| G-5 Add a product revenue line (R2+) | Orders and attach rate without fulfilment errors |
| G-6 Stay safe and compliant | No data incidents; compliance checklist green |

## 2. North Star

**Completed appointments originating from the platform per month** (status `COMPLETED`, source = web). It rewards the whole chain (request → decision → attendance) and cannot be inflated by unattended requests.

## 3. Metrics

| ID | Metric | Definition | Instrumentation | Target |
|---|---|---|---|---|
| M-01 | Visit→request conversion | Requests submitted ÷ unique visitors to service/portfolio pages | `request_submitted`, page views | TBD after 8-week baseline |
| M-02 | Request completion rate | Submitted ÷ started | `request_started`, `request_submitted` | TBD |
| M-03 | **Time to decision** | Median and p90 minutes from `REQUESTED` to first decision | DB timestamps | Within the promised window for ≥ X% (**X TBD**, Q-020) |
| M-04 | Approval rate | Approved ÷ decided | DB | Informational |
| M-05 | Request expiry rate | Expired ÷ submitted | DB | Lower is better; alert if rising |
| M-06 | Reschedule/cancel via self-service | Self-service changes ÷ all changes | DB | TBD |
| M-07 | No-show rate | `NO_SHOW` ÷ (completed + no-show) | DB | Baseline first; vendor claims (10–15% [S33](research/bibliography.md)) are **not** a target |
| M-08 | Admin minutes per decision | Owner-reported; later session time | Survey/telemetry | TBD |
| M-09 | Conflict incidents | Approvals blocked by overlap; double-bookings reaching the calendar | DB, logs | **Double-bookings = 0** |
| M-10 | Checkout completion (R2) | Orders paid ÷ checkout started | Events | TBD |
| M-11 | Product attach rate (R2) | Orders/reservations linked to an appointment ÷ appointments | DB | TBD |
| M-12 | Notification delivery | Delivered ÷ sent (per channel) | Provider webhooks | ≥ 98% (**proposed**) |
| M-13 | Core Web Vitals (mobile, p75) | LCP, INP, CLS | Field data/CrUX, Lighthouse CI | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (web.dev "good" thresholds, [R](research/bibliography.md)) |
| M-14 | Availability | Uptime of public site and request endpoint | Uptime monitor | ≥ 99.5% monthly (**proposed**) |
| M-15 | Accessibility | Open critical a11y defects | axe + manual audit | 0 at launch |
| M-16 | Security hygiene | Time to patch critical advisories | Dependency alerts | ≤ 72 h (**proposed**) |

## 4. Event taxonomy (privacy-friendly analytics, no personal data in events)

`page_view` · `cta_click{location}` · `request_started` · `request_step_completed{step}` · `request_submitted{service_count}` · `request_error{field}` · `manage_link_opened` · `change_requested{type}` · `product_viewed` · `cart_add` · `checkout_started` · `order_paid` (R2).

## 5. Review rhythm

Weekly for the first 8 weeks after launch (owner + developer, 15 minutes: M-03, M-02, M-09); monthly afterwards. Set business targets only after the baseline period; record them here.
