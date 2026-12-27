import type { PrismaClient } from '@repo/database';

// Shared fixtures for the booking integration tests: a fixed clock, a stylist who works Tuesday to Saturday,
// and a few services. Every value is made up; none is a business fact (Q-010 to Q-020 are unanswered).

/** Tuesday 2026-12-15, 10:00 in India. */
export const NOW = Date.UTC(2026, 11, 15, 4, 30);
export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;

/** A moment in India (UTC+5:30), as epoch milliseconds. */
export const ist = (date: string, hhmm: string): number => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return Date.parse(`${date}T00:00:00Z`) + (h * 60 + m - 330) * 60_000;
};
export const WED_10 = ist('2026-12-16', '10:00');
export const WED_11 = ist('2026-12-16', '11:00');
export const WED_14 = ist('2026-12-16', '14:00');
export const WED_1430 = ist('2026-12-16', '14:30');
export const THU_10 = ist('2026-12-17', '10:00');
export const THU_14 = ist('2026-12-17', '14:00');

const timeOfDay = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);

/**
 * Empties every table the booking tests touch (children before parents) and seeds a stylist, the business
 * settings, weekly hours Tuesday to Saturday (10:00 to 13:00 and 14:00 to 18:00), and four services:
 * svc-a fixed price 60 minutes, svc-b "from" price 90 minutes plus a 15-minute buffer, svc-c consultation
 * 30 minutes, svc-d price range 45 minutes plus a 15-minute buffer.
 */
export async function resetBookingFixtures(prisma: PrismaClient): Promise<{ staffId: string }> {
  await prisma.scheduleEntry.deleteMany();
  await prisma.outboxEvent.deleteMany();
  await prisma.rateLimitBucket.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.availabilityException.deleteMany();
  await prisma.availabilityRule.deleteMany();
  await prisma.service.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.businessProfile.deleteMany();
  await prisma.staff.deleteMany();
  const staffId = (await prisma.staff.create({ data: { displayName: 'Stylist (test)' } })).id;
  await prisma.businessProfile.create({
    data: {
      id: 1,
      minNoticeMinutes: 120,
      bookingHorizonDays: 14,
      slotGranularityMinutes: 30,
      dailyCap: null,
    },
  });
  await prisma.availabilityRule.createMany({
    data: [2, 3, 4, 5, 6].flatMap((weekday) => [
      { staffId, weekday, startLocal: timeOfDay('10:00'), endLocal: timeOfDay('13:00') },
      { staffId, weekday, startLocal: timeOfDay('14:00'), endLocal: timeOfDay('18:00') },
    ]),
  });
  const category = await prisma.serviceCategory.create({
    data: { slug: 'cat-a', name: 'Category A (test)' },
  });
  const base = { categoryId: category.id, summary: 'Summary (test)' };
  await prisma.service.createMany({
    data: [
      {
        ...base,
        slug: 'svc-a',
        name: 'Service A (test)',
        priceType: 'FIXED',
        priceMinPaise: 100_000,
        priceMaxPaise: 100_000,
        durationMinutes: 60,
        bufferMinutes: 0,
        sortOrder: 10,
      },
      {
        ...base,
        slug: 'svc-b',
        name: 'Service B (test)',
        priceType: 'FROM',
        priceMinPaise: 150_000,
        durationMinutes: 90,
        bufferMinutes: 15,
        sortOrder: 20,
      },
      {
        ...base,
        slug: 'svc-c',
        name: 'Service C (test)',
        priceType: 'CONSULTATION',
        durationMinutes: 30,
        bufferMinutes: 0,
        sortOrder: 30,
      },
      {
        ...base,
        slug: 'svc-d',
        name: 'Service D (test)',
        priceType: 'RANGE',
        priceMinPaise: 20_000,
        priceMaxPaise: 30_000,
        durationMinutes: 45,
        bufferMinutes: 15,
        sortOrder: 40,
      },
    ],
  });
  return { staffId };
}
