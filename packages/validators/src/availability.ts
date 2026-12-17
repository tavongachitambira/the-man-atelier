import { z } from 'zod';

// Shared by the pages that read availability and by the server code behind them (FR-BKG-002).
// The public query string carries service slugs and an optional start date; nothing else.

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCAL_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A real calendar date written as YYYY-MM-DD (so 2027-02-30 and 2027-13-01 are refused). */
const isRealDate = (value: string): boolean => {
  if (!LOCAL_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // An impossible date is an Invalid Date, and toISOString() throws on those instead of returning false.
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const serviceSlugSchema = z.string().max(80).regex(SLUG, 'Not a valid service reference');
export const localDateSchema = z.string().refine(isRealDate, 'Not a real calendar date');

/** BR-BKG-011: one to three services per request. */
export const MAX_SERVICES_PER_QUERY = 3;

export const availabilityQuerySchema = z.object({
  services: z.array(serviceSlugSchema).min(1).max(MAX_SERVICES_PER_QUERY),
  from: localDateSchema.optional(),
});
export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;
