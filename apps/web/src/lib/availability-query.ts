import { availabilityQuerySchema, MAX_SERVICES_PER_QUERY } from '@repo/validators';

// The address of the availability page carries service slugs (`service`, repeatable) and an optional start
// date (`from`). It is public input: parse it strictly, and never act on a value that did not validate.

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type ParsedQuery =
  | { readonly kind: 'empty' }
  | { readonly kind: 'invalid'; readonly reason: 'none' | 'too-many' | 'bad-service' | 'bad-date' }
  | { readonly kind: 'valid'; readonly services: string[]; readonly from: string | undefined };

const asList = (value: string | string[] | undefined): string[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

export function parseAvailabilityQuery(params: RawSearchParams): ParsedQuery {
  const services = [...new Set(asList(params.service).filter((slug) => slug !== ''))];
  const fromValue = asList(params.from)[0];
  const from = fromValue === undefined || fromValue === '' ? undefined : fromValue;

  if (services.length === 0) {
    // A submitted form always carries `from`, so any parameter at all means "the visitor asked".
    return Object.keys(params).length > 0 ? { kind: 'invalid', reason: 'none' } : { kind: 'empty' };
  }
  if (services.length > MAX_SERVICES_PER_QUERY) return { kind: 'invalid', reason: 'too-many' };

  const parsed = availabilityQuerySchema.safeParse({
    services,
    ...(from !== undefined ? { from } : {}),
  });
  if (!parsed.success) {
    const badDate = parsed.error.issues.some((issue) => issue.path[0] === 'from');
    return { kind: 'invalid', reason: badDate ? 'bad-date' : 'bad-service' };
  }
  return { kind: 'valid', services: parsed.data.services, from: parsed.data.from };
}

/** A link to the availability page for these services, optionally from a date, landing on the results. */
export function bookHref(services: readonly string[], from?: string | null): string {
  const query = new URLSearchParams();
  for (const slug of services) query.append('service', slug);
  if (from) query.set('from', from);
  return `/book?${query.toString()}#results`;
}
