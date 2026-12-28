// Public API of the catalog-services module (architecture-design.md §1): the service catalogue, prices and
// booking length. Other code imports from '@/modules/catalog-services' only, never from files inside it.
// The index re-exports server-only code, so client components must receive formatted values as props.
export {
  bookingLengthMinutes,
  MAX_SERVICES_PER_REQUEST,
  MIN_SERVICES_PER_REQUEST,
  ServiceSelectionError,
} from './domain/booking-length';
export type { ServiceTiming } from './domain/booking-length';
export { formatRupees } from './domain/money';
export { describePrice } from './domain/price';
export { priceLabel } from './application/price-label';
export type { PriceDescription, PricedService } from './domain/price';
export type {
  BookableService,
  CatalogueCategory,
  CatalogueService,
  PriceType,
} from './domain/types';
export { findBookableServices, listPublicCatalogue } from './application/catalogue';
export type { CatalogueDeps, ServiceLookup } from './application/catalogue';
