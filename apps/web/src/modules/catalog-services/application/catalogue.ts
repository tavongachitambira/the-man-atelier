import type { PrismaClient } from '@repo/database';
import { getDatabase } from '@/modules/platform';
import { findVisibleCatalogue, findVisibleServicesBySlug } from '../data/catalogue-repository';
import { MAX_SERVICES_PER_REQUEST, MIN_SERVICES_PER_REQUEST } from '../domain/booking-length';
import type { BookableService, CatalogueCategory } from '../domain/types';

// Use cases for the service catalogue. Dependencies are passed in so tests can use their own database;
// the default is the process-wide client (platform). The catalogue is public: nothing here needs an actor.

export interface CatalogueDeps {
  readonly db: PrismaClient;
}

const defaultDeps = (): CatalogueDeps => ({ db: getDatabase() });

/** What the public pages list: visible categories and their visible services (FR-PUB-002). */
export function listPublicCatalogue(
  deps: CatalogueDeps = defaultDeps(),
): Promise<CatalogueCategory[]> {
  return findVisibleCatalogue(deps.db);
}

export type ServiceLookup =
  | { readonly ok: true; readonly services: readonly BookableService[] }
  | { readonly ok: false; readonly reason: 'none' | 'too-many' }
  | { readonly ok: false; readonly reason: 'unknown'; readonly unknownSlugs: readonly string[] };

/**
 * Resolves a customer's selection to services the calendar can book (BR-BKG-011: one to three, each once).
 * Repeated slugs count once; hidden or missing services are reported, never silently dropped.
 */
export async function findBookableServices(
  slugs: readonly string[],
  deps: CatalogueDeps = defaultDeps(),
): Promise<ServiceLookup> {
  const unique = [...new Set(slugs)];
  if (unique.length < MIN_SERVICES_PER_REQUEST) return { ok: false, reason: 'none' };
  if (unique.length > MAX_SERVICES_PER_REQUEST) return { ok: false, reason: 'too-many' };

  const services = await findVisibleServicesBySlug(deps.db, unique);
  const found = new Set(services.map((service) => service.slug));
  const unknownSlugs = unique.filter((slug) => !found.has(slug));
  if (unknownSlugs.length > 0) return { ok: false, reason: 'unknown', unknownSlugs };
  return { ok: true, services };
}
