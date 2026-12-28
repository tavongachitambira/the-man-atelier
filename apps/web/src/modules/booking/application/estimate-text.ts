import { priceLabel, type PricedService } from '@/modules/catalog-services';
import type { Estimate } from '../domain/estimate';

/** An estimate in the same words as a service's price: a figure, a range, "from", or after a consultation. */
export function estimateText({ minPaise, maxPaise }: Estimate): string {
  const priced: PricedService =
    minPaise === null
      ? { priceType: 'CONSULTATION', priceMinPaise: null, priceMaxPaise: null }
      : maxPaise === null
        ? { priceType: 'FROM', priceMinPaise: minPaise, priceMaxPaise: null }
        : minPaise === maxPaise
          ? { priceType: 'FIXED', priceMinPaise: minPaise, priceMaxPaise: maxPaise }
          : { priceType: 'RANGE', priceMinPaise: minPaise, priceMaxPaise: maxPaise };
  return priceLabel(priced);
}
