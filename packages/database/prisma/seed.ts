import { createPrismaClient } from '../src/client';

// DEV DEFAULT, not a business fact. A clearly fake stylist row so local development has a staff member.
// Business content (services, prices, hours) is entered by the owner, never seeded.
const DEV_STAFF_ID = '00000000-0000-7000-8000-000000000001';
const DEV_STAFF_NAME = 'DEV DEFAULT, not a business fact (stylist)';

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

const prisma = createPrismaClient({ connectionString });
try {
  await prisma.staff.upsert({
    where: { id: DEV_STAFF_ID },
    update: { displayName: DEV_STAFF_NAME },
    create: { id: DEV_STAFF_ID, displayName: DEV_STAFF_NAME },
  });
  console.log('Seeded 1 development staff row (DEV DEFAULT).');
} finally {
  await prisma.$disconnect();
}
