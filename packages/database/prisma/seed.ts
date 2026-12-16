import { createPrismaClient } from '../src/client';
import {
  DEV_BUSINESS_PROFILE,
  DEV_CATEGORIES,
  DEV_SERVICE_SUMMARY,
  DEV_SERVICES,
  DEV_STAFF_ID,
  DEV_STAFF_NAME,
  DEV_WEEKLY_WINDOWS,
  DEV_WORKING_WEEKDAYS,
} from './dev-defaults';

// DEV DEFAULT, not a business fact. Fake development data only (see dev-defaults.ts for why each value is
// a placeholder). The owner's real services, prices and hours are entered by the owner and never seeded.
// The seed is idempotent and never overwrites rows that already exist for owner-editable settings.

const appEnv = process.env.APP_ENV;
if (appEnv !== 'local') {
  throw new Error(
    'Refusing to seed: set APP_ENV=local. The seed contains fake development data only.',
  );
}
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set (see .env.example).');
}

/** 'HH:MM:SS' to the Date Prisma expects for a `time` column (the date part is ignored by PostgreSQL). */
const timeOfDay = (hhmmss: string): Date => new Date(`1970-01-01T${hhmmss}.000Z`);

const prisma = createPrismaClient({ connectionString });
try {
  await prisma.staff.upsert({
    where: { id: DEV_STAFF_ID },
    update: { displayName: DEV_STAFF_NAME },
    create: { id: DEV_STAFF_ID, displayName: DEV_STAFF_NAME },
  });

  // Settings: created once, then left alone so local edits survive a re-seed.
  await prisma.businessProfile.upsert({
    where: { id: DEV_BUSINESS_PROFILE.id },
    update: {},
    create: { ...DEV_BUSINESS_PROFILE },
  });

  const categoryIds = new Map<string, string>();
  for (const category of DEV_CATEGORIES) {
    const row = await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: { name: category.name, sortOrder: category.sortOrder },
      create: { ...category },
    });
    categoryIds.set(category.slug, row.id);
  }

  for (const { categorySlug, ...service } of DEV_SERVICES) {
    const categoryId = categoryIds.get(categorySlug);
    if (!categoryId) throw new Error(`Seed bug: unknown category ${categorySlug}`);
    const data = {
      ...service,
      priceFactors: [...service.priceFactors],
      summary: DEV_SERVICE_SUMMARY,
      categoryId,
    };
    await prisma.service.upsert({ where: { slug: service.slug }, update: data, create: data });
  }

  // Weekly hours: created only when the dev stylist has none, so a re-seed never undoes local edits.
  const existingRules = await prisma.availabilityRule.count({ where: { staffId: DEV_STAFF_ID } });
  if (existingRules === 0) {
    await prisma.availabilityRule.createMany({
      data: DEV_WORKING_WEEKDAYS.flatMap((weekday) =>
        DEV_WEEKLY_WINDOWS.map((window) => ({
          staffId: DEV_STAFF_ID,
          weekday,
          startLocal: timeOfDay(window.startLocal),
          endLocal: timeOfDay(window.endLocal),
        })),
      ),
    });
  }

  console.log(
    `Seeded DEV DEFAULT data: 1 staff row, scheduling settings, ${DEV_CATEGORIES.length} categories, ` +
      `${DEV_SERVICES.length} services, weekly hours (${existingRules === 0 ? 'created' : 'kept'}).`,
  );
} finally {
  await prisma.$disconnect();
}
