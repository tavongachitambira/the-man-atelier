import { drainBookingOutbox } from '@/modules/booking';
import { cronSecret, isAuthorisedJobCall } from '@/modules/platform';

// The outbox-drain job (backend-architecture.md §3), called by a scheduler every minute with
// "Authorization: Bearer <CRON_SECRET>". GET as well as POST, because some schedulers only send GET; the
// secret is required either way, so a prefetched link does nothing.

export const dynamic = 'force-dynamic';

async function drain(request: Request): Promise<Response> {
  const secret = cronSecret();
  if (!secret) return Response.json({ error: 'jobs are not configured' }, { status: 503 });
  if (!isAuthorisedJobCall(request.headers.get('authorization'), secret)) {
    return new Response(null, { status: 401 });
  }
  const result = await drainBookingOutbox();
  return Response.json(result, { status: 'status' in result ? 503 : 200 });
}

export const GET = drain;
export const POST = drain;
