import { formatRupees } from './money';
import type { PriceType } from './types';

// BR-PRC-001: a service shows its price type honestly: a fixed price, a "from" price, a range, or
// "price on consultation". The words around these amounts are user-interface copy (src/i18n); this
// returns the structure and the formatted amounts.

export type PriceDescription =
  | { readonly kind: 'fixed'; readonly amount: string }
  | { readonly kind: 'from'; readonly amount: string }
  | { readonly kind: 'range'; readonly min: string; readonly max: string }
  | { readonly kind: 'consultation' };

export interface PricedService {
  readonly priceType: PriceType;
  readonly priceMinPaise: number | null;
  readonly priceMaxPaise: number | null;
}

/** The database CHECK keeps the fields consistent with the type; a mismatch here is a bug, so it throws. */
export function describePrice(service: PricedService): PriceDescription {
  const { priceType, priceMinPaise: min, priceMaxPaise: max } = service;
  switch (priceType) {
    case 'FIXED':
      if (min === null || max !== min) break;
      return { kind: 'fixed', amount: formatRupees(min) };
    case 'FROM':
      if (min === null || max !== null) break;
      return { kind: 'from', amount: formatRupees(min) };
    case 'RANGE':
      if (min === null || max === null || max < min) break;
      return { kind: 'range', min: formatRupees(min), max: formatRupees(max) };
    case 'CONSULTATION':
      if (min !== null || max !== null) break;
      return { kind: 'consultation' };
  }
  throw new RangeError(`Price fields do not match price type ${priceType}.`);
}
