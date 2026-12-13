import { z } from 'zod';

/** Liveness: the process is up. No dependency is checked, so it never fails because a database is down. */
export const healthResponseSchema = z.strictObject({
  status: z.literal('ok'),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

/** Readiness: the process can do useful work (database reachable). */
export const readinessResponseSchema = z.strictObject({
  status: z.enum(['ok', 'unavailable']),
  checks: z.strictObject({
    database: z.enum(['ok', 'failed']),
  }),
});
export type ReadinessResponse = z.infer<typeof readinessResponseSchema>;
