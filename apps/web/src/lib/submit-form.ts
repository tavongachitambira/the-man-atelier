import type { RequestFormValues } from './request-form';

/**
 * The fields the request form posts: "service" and "start" repeat (one per chosen service; the preferred time
 * first, then alternates), then name, email, phone and the idempotency key rendered with the form. The shared
 * schema does the validating; empty time selects are dropped.
 */
export function submitInputFromFormData(form: FormData): Record<string, unknown> {
  const starts = form.getAll('start');
  return {
    idempotencyKey: form.get('idempotencyKey'),
    serviceSlugs: form.getAll('service'),
    // An alternative is never promoted to first choice behind the guest's back: with no first choice there is
    // no time at all, and the schema asks for one.
    preferredStarts: starts[0] === '' ? [] : starts.filter((value) => value !== ''),
    name: form.get('name'),
    email: form.get('email'),
    phone: form.get('phone'),
  };
}

/** Longer than any field accepts: enough to show a mistake back, not enough to echo a document. */
const ECHO_LIMIT = 300;

const typed = (value: unknown): string =>
  typeof value === 'string' ? value.slice(0, ECHO_LIMIT) : '';

/**
 * What the guest typed and chose, as posted, so a refused form can be shown again with nothing lost. It goes
 * back to the same browser only, and is never stored or logged.
 */
export function requestFormValues(form: FormData): RequestFormValues {
  const starts = form.getAll('start');
  return {
    idempotencyKey: typed(form.get('idempotencyKey')),
    starts: [typed(starts[0]), typed(starts[1]), typed(starts[2])],
    name: typed(form.get('name')),
    email: typed(form.get('email')),
    phone: typed(form.get('phone')),
  };
}
