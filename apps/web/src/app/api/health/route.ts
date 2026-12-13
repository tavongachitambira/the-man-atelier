import { healthResponseSchema } from '@repo/validators';

// Liveness only: no dependency is touched, so this never fails because the database is down.
// The deeper check is /api/health/ready (backend-architecture.md §7).
export const dynamic = 'force-dynamic';

export function GET(): Response {
  return Response.json(healthResponseSchema.parse({ status: 'ok' }), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
