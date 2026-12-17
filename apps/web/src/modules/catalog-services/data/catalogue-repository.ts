import type { PrismaClient } from '@repo/database';
import type { BookableService, CatalogueCategory, CatalogueService } from '../domain/types';

// The only place in this module that touches the database. Everything here reads public data: only
// visible services in visible categories ever leave this file.

interface ServiceRow {
  id: string;
  slug: string;
  name: string;
  summary: string;
  body: string | null;
  suitability: string | null;
  preparation: string | null;
  priceType: CatalogueService['priceType'];
  priceMinPaise: number | null;
  priceMaxPaise: number | null;
  priceFactors: string[];
  durationMinutes: number;
  bufferMinutes: number;
}

const toCatalogueService = (row: ServiceRow): CatalogueService => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  summary: row.summary,
  body: row.body,
  suitability: row.suitability,
  preparation: row.preparation,
  priceType: row.priceType,
  priceMinPaise: row.priceMinPaise,
  priceMaxPaise: row.priceMaxPaise,
  priceFactors: row.priceFactors,
  durationMinutes: row.durationMinutes,
});

const ORDER = [{ sortOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }] as const;

/** Visible categories that have at least one visible service, with those services, in display order. */
export async function findVisibleCatalogue(db: PrismaClient): Promise<CatalogueCategory[]> {
  const categories = await db.serviceCategory.findMany({
    where: { isVisible: true, services: { some: { isVisible: true } } },
    orderBy: [...ORDER],
    include: { services: { where: { isVisible: true }, orderBy: [...ORDER] } },
  });
  return categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    services: category.services.map(toCatalogueService),
  }));
}

/** The visible services with these slugs (in a visible category), in the order requested. */
export async function findVisibleServicesBySlug(
  db: PrismaClient,
  slugs: readonly string[],
): Promise<BookableService[]> {
  if (slugs.length === 0) return [];
  const rows = await db.service.findMany({
    where: { slug: { in: [...slugs] }, isVisible: true, category: { isVisible: true } },
  });
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  return slugs.flatMap((slug) => {
    const row = bySlug.get(slug);
    return row ? [{ ...toCatalogueService(row), bufferMinutes: row.bufferMinutes }] : [];
  });
}
