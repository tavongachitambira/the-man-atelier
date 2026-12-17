export type PriceType = 'FIXED' | 'FROM' | 'RANGE' | 'CONSULTATION';

/** What the public catalogue shows about a service. The buffer is internal and is not part of this. */
export interface CatalogueService {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  readonly body: string | null;
  readonly suitability: string | null;
  readonly preparation: string | null;
  readonly priceType: PriceType;
  readonly priceMinPaise: number | null;
  readonly priceMaxPaise: number | null;
  /** What moves the price (BR-PRC-001); only meaningful for FROM and RANGE. */
  readonly priceFactors: readonly string[];
  readonly durationMinutes: number;
}

export interface CatalogueCategory {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly services: readonly CatalogueService[];
}

/** A service a customer can ask for, with the buffer the calendar needs after it. */
export interface BookableService extends CatalogueService {
  readonly bufferMinutes: number;
}
