// The estimate a guest sees for a request (FR-BKG-003): the services' price bounds added up. Money is integer
// paise (ADR-0011). A service with a price range or a "from" price makes the total a range or a minimum, and a
// consultation-priced service adds nothing to it, so the total says no more than what is known.

export interface PriceBounds {
  readonly priceMinPaise: number | null;
  readonly priceMaxPaise: number | null;
}

export interface Estimate {
  /** Null when no service has a price. */
  readonly minPaise: number | null;
  /** Null when any service has no upper bound ("from" and consultation prices), so the total is open-ended. */
  readonly maxPaise: number | null;
}

/**
 * The maximum is present only if every service has one, and then a minimum is present too, so the result
 * always satisfies the database rule: no maximum without a minimum, and the maximum at least the minimum.
 */
export function estimateTotal(prices: readonly PriceBounds[]): Estimate {
  let minPaise = 0;
  let maxPaise = 0;
  let anyMin = false;
  let everyMax = prices.length > 0;
  for (const price of prices) {
    if (price.priceMinPaise !== null) {
      minPaise += price.priceMinPaise;
      anyMin = true;
    }
    if (price.priceMaxPaise === null) everyMax = false;
    else maxPaise += price.priceMaxPaise;
  }
  return {
    minPaise: anyMin ? minPaise : null,
    maxPaise: anyMin && everyMax ? maxPaise : null,
  };
}
