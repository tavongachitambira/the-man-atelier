import { checkReadiness } from '@/modules/platform';

// Readiness: can this instance reach its database? 503 tells the platform not to route traffic here.
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  const { ok, body } = await checkReadiness();
  return Response.json(body, {
    status: ok ? 200 : 503,
    headers: { 'Cache-Control': 'no-store' },
  });
}
