/**
 * The address a request came from, as the proxy in front of the app reports it: the last entry of
 * x-forwarded-for (the one the nearest proxy wrote), else x-real-ip, else "unknown" (such callers share one
 * rate-limit bucket). This assumes exactly one trusted proxy (KI-29). Without one a caller can forge the header
 * and dodge the per-address limits; the per-contact and per-link limits still apply.
 */
export function clientIpFrom(headers: Pick<Headers, 'get'>): string {
  const candidates = [
    headers.get('x-forwarded-for')?.split(',').at(-1)?.trim(),
    headers.get('x-real-ip')?.trim(),
  ];
  const ip = candidates.find((value) => value !== undefined && value !== '') ?? 'unknown';
  return ip.slice(0, 64);
}
