import { describePrice, type PricedService } from '@/modules/catalog-services';
import { messages } from '@/i18n/messages';

/** The words for a service's price, from its price type (BR-PRC-001). Server components only. */
export function priceLabel(service: PricedService): string {
  const price = describePrice(service);
  switch (price.kind) {
    case 'fixed':
      return price.amount;
    case 'from':
      return messages.services.priceFrom(price.amount);
    case 'range':
      return messages.services.priceRange(price.min, price.max);
    case 'consultation':
      return messages.services.priceConsultation;
  }
}
