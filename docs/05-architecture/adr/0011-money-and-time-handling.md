# ADR-0011: Money and time handling

- **Status:** **Accepted** (2026-12-09, as written) · **Date:** 2026-12-07 · **Deciders:** developer
- **Related:** [Business rules](../../02-requirements/business-rules.md) · [Data dictionary](../../06-database/data-dictionary.md) · [Data integrity](../../06-database/data-integrity-and-migrations.md)

## Decision
**Money:** store amounts as **integer paise** with a `currency` column (default `INR`); no floating point anywhere. Display with locale formatting (`en-IN` digit grouping). Prices are tax-inclusive (Q-035); for orders, store a **per-line snapshot** of price, tax rate and tax amount at purchase time, because rates and prices change. Rounding rule is documented once and tested.

**Time:** store instants as `timestamptz` (UTC). The business time zone (`Asia/Kolkata`) is configuration. Weekly hours are stored as weekday + local time-of-day; exceptions and holidays as local `date`s. Convert at the edges with **one** date library; no arithmetic on local-time strings; tests use a fixed clock. Emails show times with an "IST" label.

## Alternatives considered
Decimal columns (workable but invites float conversion in JS) · storing local times (breaks across zones/DST for future locations).

## Consequences
Correctness by construction; slightly more conversion code at the edges. India has no daylight saving, but the design does not rely on that, keeping multi-location expansion safe.

## Implementation notes (Slice 1, 2026-12-15)

- **The one date library is the platform's own `Temporal`.** Node 26.14.0 ships it without a flag and TypeScript 6.0.3 types it (`"lib": ["esnext.temporal"]` in `apps/web/tsconfig.json`), so no dependency is added; Luxon and date-fns with a time-zone add-on, the candidates in [technology-stack](../technology-stack.md), would each be one more supply-chain item for something the runtime now does. It is used in exactly one file, `apps/web/src/modules/scheduling/domain/time.ts`. Everything else in the availability engine works on epoch-millisecond instants, `YYYY-MM-DD` local dates and whole minutes after local midnight, so no arithmetic on local-time strings exists. This needs Node 26 or later at runtime, which `engines` already requires; if the hosting decision ([ADR-0012](0012-hosting-and-environments.md)) cannot provide it, reopen this note.
- **Fixed in code and tests:** weekday numbering is 0 = Sunday to 6 = Saturday (PostgreSQL `extract(dow)`); local windows are half-open `[start, end)`, like the exclusion constraint; "N days" means calendar days; where clocks change, a local time that does not exist resolves to the first valid instant after the gap and a local time that happens twice resolves to its first occurrence. `Asia/Kolkata` never exercises these rules; a test with `America/New_York` keeps them honest.
- **Clock.** The engine takes `nowMs`; the use case takes an injected `now`, defaulting to `Date.now`. No domain code reads a clock.
- **Money.** `formatRupees` (catalog-services) formats integer paise with `en-IN` digit grouping: whole rupees without decimals, paise only when present. R1 catalogue prices carry no `currency` column: [database-schema](../../06-database/database-schema.md) defines `currency` only on `customer_order` (R2), so service prices are INR by definition. Whether services also need the column the Decision above mentions is open for the developer; nothing in R1 requires it.
