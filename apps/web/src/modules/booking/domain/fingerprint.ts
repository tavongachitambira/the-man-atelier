// What identifies "the same form" for idempotency (api-conventions.md: the same key with the same payload
// returns the original result, the same key with a different payload is a 422). The text is canonical: fixed
// key order, normalised values, and the lists in the order the guest chose (the order of services and times
// is part of the request). Hashing is done by the application layer.

export interface RequestFingerprintInput {
  readonly serviceSlugs: readonly string[];
  readonly preferredStarts: readonly number[];
  readonly name: string;
  readonly email: string;
  readonly phone: string;
}

/** The "v" is for a future change of what counts as the same form. */
export const canonicalRequestText = (request: RequestFingerprintInput): string =>
  JSON.stringify({
    v: 1,
    serviceSlugs: [...request.serviceSlugs],
    preferredStarts: [...request.preferredStarts],
    name: request.name,
    email: request.email,
    phone: request.phone,
  });
