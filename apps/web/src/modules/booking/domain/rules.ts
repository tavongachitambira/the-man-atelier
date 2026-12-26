// Booking rules that are plain arithmetic (docs/02-requirements/business-rules.md). The clock comes in as a
// parameter. Values that are still owner decisions are marked and live in configuration, not here.

/** BR-BKG-005 (proposed): open requests allowed per contact, 1 until the manage link has been opened once. */
export const OPEN_REQUEST_CAP_UNVERIFIED = 1;
/** BR-BKG-005 (proposed): 2 once the contact is verified, that is, the manage link was opened. */
export const OPEN_REQUEST_CAP_VERIFIED = 2;

export const openRequestCap = (verified: boolean): number =>
  verified ? OPEN_REQUEST_CAP_VERIFIED : OPEN_REQUEST_CAP_UNVERIFIED;

export const hasReachedOpenRequestCap = (openRequests: number, verified: boolean): boolean =>
  openRequests >= openRequestCap(verified);

/** Manage tokens are deleted 30 days after the appointment (data-dictionary.md, retention). */
export const MANAGE_TOKEN_GRACE_DAYS = 30;

const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/** BR-BKG-004: the owner's deadline is the submission time plus the reply window (Q-020, an owner decision). */
export function replyDeadlineMs(submittedAtMs: number, replyWindowHours: number): number {
  if (!Number.isFinite(replyWindowHours) || replyWindowHours <= 0) {
    throw new RangeError('The reply window must be a positive number of hours');
  }
  return submittedAtMs + replyWindowHours * MS_PER_HOUR;
}

/** A manage link works until the grace period after the latest time asked for, plus the booking length. */
export function manageTokenExpiryMs(
  preferredStartsMs: readonly number[],
  bookingLengthMinutes: number,
): number {
  if (preferredStartsMs.length === 0)
    throw new RangeError('A request has at least one preferred time');
  return (
    Math.max(...preferredStartsMs) +
    bookingLengthMinutes * MS_PER_MINUTE +
    MANAGE_TOKEN_GRACE_DAYS * MS_PER_DAY
  );
}
