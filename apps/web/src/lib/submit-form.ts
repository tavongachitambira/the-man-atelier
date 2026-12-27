/**
 * The fields the request form posts: "service" and "start" repeat (one per chosen service; the preferred time
 * first, then alternates), then name, email, phone and the idempotency key rendered with the form. The shared
 * schema does the validating; empty time selects are dropped.
 */
export function submitInputFromFormData(form: FormData): Record<string, unknown> {
  return {
    idempotencyKey: form.get('idempotencyKey'),
    serviceSlugs: form.getAll('service'),
    preferredStarts: form.getAll('start').filter((value) => value !== ''),
    name: form.get('name'),
    email: form.get('email'),
    phone: form.get('phone'),
  };
}
