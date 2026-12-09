# ADR-0008: Payments — Razorpay, phased to R2

- **Status:** Proposed · **Date:** 2026-12-07 · **Deciders:** owner + developer (pending; Q-040)
- **Related:** [Payment integration](../../07-api-and-integrations/payment-integration.md) · [Payment security](../../08-security-and-compliance/payment-security.md) · [Business model §2](../../01-product/business-model.md)

## Context
UPI carries most Indian retail payment transactions by volume ([S16](../../01-product/research/bibliography.md)). Razorpay's standard domestic fee is 2% + 18% GST (2.36%), including standard UPI, with no setup fee ([S13](../../01-product/research/bibliography.md), [S14](../../01-product/research/bibliography.md)). R1 needs **no online payment**; R2 needs checkout; R3 may need deposits (Q-023).

## Decision
- **No payment code in R1.** The data model and state machine reserve room for `AWAITING_DEPOSIT` and payments.
- **R2: Razorpay** behind a `PaymentProvider` port (Strategy + Adapter). Hosted checkout so card data never reaches our servers.
- **Server is authoritative:** amounts computed from the database; order created server-side with an idempotency key; payment considered successful only after **signature verification and a verified webhook**; webhooks idempotent and replay-safe; daily reconciliation.
- **UPI-first** presentation; no pre-selected add-ons; fees are not added as a hidden surcharge.

## Alternatives considered
| Option | Verdict |
|---|---|
| Cashfree / PayU / PhonePe PG | Viable; compare fees, settlement and KYC at R2 start |
| Stripe | Availability for Indian businesses not verified here |
| Shopify Payments | Not available in India ([S12](../../01-product/research/bibliography.md)) |
| Payment links / UPI QR only (no gateway integration) | Valid R2-lite for pay-at-salon; no reconciliation |
| Cash on delivery | Operationally costly (returns, cash handling); decide only with the owner (Q-032) |

## Consequences
+ Smaller R1; payment risk isolated to R2. − Promotional fee waivers for new merchants exist but end; budget for 2.36% ([S14](../../01-product/research/bibliography.md)). PCI scope is minimal with hosted checkout — **confirm with the provider's documentation**.

## What could change this
The owner already has another gateway; settlement-time or fee changes; a deposit requirement arriving earlier (Q-023).
