import { messages } from '@/i18n/messages';
import type { GuestFailure, GuestOutcome } from '@/modules/booking';

// What a Server Action returns (api-conventions.md): { ok: true, data } or { ok: false, code, message, … }.

export type ActionResult<T> =
  { readonly ok: true; readonly data: T } | (GuestFailure & { readonly message: string });

export function failureMessage(failure: GuestFailure): string {
  const text = messages.actionErrors;
  switch (failure.code) {
    case 'RATE_LIMITED':
      return text.rateLimited(Math.max(1, Math.ceil(failure.retryAfterSeconds / 60)));
    case 'VALIDATION':
      return text.validation;
    case 'UNPROCESSABLE':
      return {
        'slot-unavailable': text.slotUnavailable,
        'request-limit-reached': text.requestLimit,
        'services-unavailable': text.servicesUnavailable,
        'idempotency-conflict': text.alreadySent,
      }[failure.reason];
    case 'UNAVAILABLE':
      return text.unavailable;
    case 'NOT_FOUND':
      return text.linkNotFound;
  }
}

/** A handler's outcome as an action result: the data shaped for the page, or the failure with its words. */
export const toActionResult = <T, V>(
  outcome: GuestOutcome<T>,
  view: (data: T) => V,
): ActionResult<V> =>
  outcome.ok
    ? { ok: true, data: view(outcome.data) }
    : { ...outcome, message: failureMessage(outcome) };
