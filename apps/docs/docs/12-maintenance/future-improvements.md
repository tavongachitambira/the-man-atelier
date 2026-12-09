# Future Improvements

> **Purpose:** Ideas beyond R4 or not yet justified, each with the evidence/trigger needed and what it would change. Nothing here is committed.
> **Status:** Living · 2026-12-07
> **Related:** [Opportunity evaluation](../01-product/research/opportunity-evaluation.md) · [System overview §5](../05-architecture/system-overview.md) · [Technical debt](technical-debt.md)

| Idea | Trigger | What changes | Notes |
|---|---|---|---|
| **Multiple stylists** | A second person takes bookings | Staff selection UI, per-staff availability and constraint (already `staff_id`), roles, assistant access, notifications routing | Not multi-tenant SaaS |
| **Multiple locations** | A second location opens | `location_id`, per-location hours/time zone, location pages | Add only then |
| **Native/mobile app** | Approved client beyond the web | Public `/api/v1` + OpenAPI, `packages/api`, push | Evaluate PWA first |
| **Trusted-client auto-approve** | Latency pain measured (M-03/M-05) | Policy engine, flag on customers | R4 candidate |
| **Deposits** | No-show baseline justifies it (Q-023) | `AWAITING_DEPOSIT`, payment deadline, refunds | State machine ready |
| **WhatsApp Business API** | Owner prefers WhatsApp; volume justifies cost | Provider, templates, opt-in records | Pricing unverified |
| **Loyalty / referrals / gift cards** | Evidence of demand and regulatory research complete | Balances, liability accounting | Gift-card rules **not researched** |
| **AI owner assistant** | Owner time still the bottleneck | Draft replies and alt text, human approval | No customer-facing bot |
| **Accounting integration** | Owner's tools known (Q-044) | Export/sync adapters | CSV export first |
| **Multilingual site** | Q-004 | `/hi/…` or other locale routes | Structure ready |
| **Advanced analytics / cohorts** | Enough data | Read models, retention reports | Keep privacy-friendly |
| **Waitlist** | Frequent fully-booked days | Waitlist entity and notifications | O-20 |
| **Marketplace listing integration** | Owner wants discovery channels | Calendar sync adapters | Commission economics ([competitors](../01-product/research/competitor-analysis.md)) |
| **SMS reminders** | Email proves insufficient; sender-registration burden understood | SMS adapter and consent | Overhead unverified |
| **Search** | > ~200 SKUs or content volume | Search UI/index | Only with demand |
| **Worker and queue** | Jobs outgrow cron | Long-running worker, queue | TD-04 |

Promote an idea only through the scope-change rule in [scope](../01-product/scope-and-out-of-scope.md) §5.
