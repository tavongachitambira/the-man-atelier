// DEV DEFAULT, not a business fact.
//
// Everything in this file is made-up development data so the catalogue and the availability engine have
// something to show locally. The owner has not answered the questions these stand in for:
//   Q-010 (which services exist), Q-011 (prices), Q-012 (buffers between appointments),
//   Q-015 (working hours, minimum notice, booking horizon), Q-025 (exact time or time window).
// Nothing here may be copied into documentation, copy or tests as if it were true of the business.
// Each text field says so, so a stray row in a screenshot cannot be mistaken for the real thing.
// The seed refuses to run unless APP_ENV=local (see seed.ts).

const LABEL = 'DEV DEFAULT, not a business fact';

export const DEV_STAFF_ID = '00000000-0000-7000-8000-000000000001';
export const DEV_STAFF_NAME = `${LABEL} (stylist)`;

/** Scheduling settings. The time zone is the documented default (ADR-0011); the numbers are placeholders. */
export const DEV_BUSINESS_PROFILE = {
  id: 1,
  timezone: 'Asia/Kolkata',
  minNoticeMinutes: 24 * 60,
  bookingHorizonDays: 60,
  slotGranularityMinutes: 30,
  dailyCap: null,
} as const;

export const DEV_CATEGORIES = [
  { slug: 'dev-default-category-a', name: `Sample category A (${LABEL})`, sortOrder: 10 },
  { slug: 'dev-default-category-b', name: `Sample category B (${LABEL})`, sortOrder: 20 },
] as const;

type DevService = {
  slug: string;
  categorySlug: (typeof DEV_CATEGORIES)[number]['slug'];
  name: string;
  priceType: 'FIXED' | 'FROM' | 'RANGE' | 'CONSULTATION';
  priceMinPaise: number | null;
  priceMaxPaise: number | null;
  priceFactors: string[];
  durationMinutes: number;
  bufferMinutes: number;
  sortOrder: number;
};

/** One service of each price type, with different durations and buffers, so every display path is exercised. */
export const DEV_SERVICES: readonly DevService[] = [
  {
    slug: 'dev-default-service-1',
    categorySlug: 'dev-default-category-a',
    name: `Sample service 1, fixed price (${LABEL})`,
    priceType: 'FIXED',
    priceMinPaise: 100_000,
    priceMaxPaise: 100_000,
    priceFactors: [],
    durationMinutes: 60,
    bufferMinutes: 0,
    sortOrder: 10,
  },
  {
    slug: 'dev-default-service-2',
    categorySlug: 'dev-default-category-a',
    name: `Sample service 2, from price (${LABEL})`,
    priceType: 'FROM',
    priceMinPaise: 150_000,
    priceMaxPaise: null,
    priceFactors: ['sample factor: hair length', 'sample factor: hair density'],
    durationMinutes: 90,
    bufferMinutes: 15,
    sortOrder: 20,
  },
  {
    slug: 'dev-default-service-3',
    categorySlug: 'dev-default-category-b',
    name: `Sample service 3, price range (${LABEL})`,
    priceType: 'RANGE',
    priceMinPaise: 200_000,
    priceMaxPaise: 350_000,
    priceFactors: ['sample factor: hair length'],
    durationMinutes: 120,
    bufferMinutes: 15,
    sortOrder: 10,
  },
  {
    slug: 'dev-default-service-4',
    categorySlug: 'dev-default-category-b',
    name: `Sample service 4, priced on consultation (${LABEL})`,
    priceType: 'CONSULTATION',
    priceMinPaise: null,
    priceMaxPaise: null,
    priceFactors: [],
    durationMinutes: 30,
    bufferMinutes: 10,
    sortOrder: 20,
  },
];

export const DEV_SERVICE_SUMMARY = `${LABEL}.`;

/** Weekly hours: Tuesday to Saturday (weekday 2..6, 0 = Sunday), with a break in the middle of the day. */
export const DEV_WEEKLY_WINDOWS = [
  { startLocal: '10:00:00', endLocal: '13:00:00' },
  { startLocal: '14:00:00', endLocal: '18:00:00' },
] as const;
export const DEV_WORKING_WEEKDAYS = [2, 3, 4, 5, 6] as const;
