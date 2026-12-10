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
