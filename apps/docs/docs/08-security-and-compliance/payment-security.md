# Payment Security (R2)

> **Purpose:** Specific controls for taking money, so R2 does not introduce fraud, double charges or card-data liability.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Card-data and RBI obligations are **not re-verified** here; confirm with the gateway's documentation and compliance guidance at R2 start.
> **Related:** [Payment integration](../07-api-and-integrations/payment-integration.md) · [ADR-0008](../05-architecture/adr/0008-payments-razorpay-and-phasing.md) · [Threat model AB-05–07](threat-model.md)

| Area | Control |
|---|---|
| Card data scope | Hosted gateway checkout only; **no card numbers, CVV or expiry ever reach our servers, logs or database**; do not store card data (SEC-022). Confirm the resulting PCI scope with the provider |
| Amount integrity | Totals from the database; gateway order created for that exact amount; mismatch between gateway amount and order total → payment rejected and flagged |
| Confirmation | Only verified webhook (or verified server-side status fetch) marks an order paid; browser success callbacks are provisional |
| Replay and duplicates | Event-id uniqueness; idempotency keys; status transitions only forward along the allowed order state machine |
| Refunds | Owner only, reason required, **re-authentication**, audited; partial refunds capped at paid amount; gateway refund id stored |
| Reconciliation | Daily job compares gateway captures/refunds with local state; mismatches alert the owner and developer |
| Secrets | Key id/secret and webhook secret server-side only; separate test and live keys; rotation steps documented; never in client code or logs |
| Fraud and abuse | Rate limits on checkout start; stock reservation TTL; velocity alerts on repeated failures; manual review for unusual orders (owner discretion) |
| Customer data | Share the minimum with the gateway; no payment details in our analytics or error reports |
| Disputes | Keep order, payment, delivery and communication evidence for the retention period (TBD with accountant) |
| Testing | Sandbox only; negative tests for tampering, replays and out-of-order events ([security testing](../09-testing-and-quality/security-testing.md)) |
| Fee honesty | No hidden surcharge; consumer pricing rules apply ([legal](legal-and-regulatory-considerations.md)) |
