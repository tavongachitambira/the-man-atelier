// Retry policy of the outbox (backend-architecture.md §3: exponential back-off, then FAILED, visible).

/** Attempts, including the first, before an event is left FAILED for a person to look at. */
export const MAX_ATTEMPTS = 8;

/** A claim older than this is taken to belong to a job that died, and the event may be claimed again. */
export const STALE_CLAIM_MS = 10 * 60_000;

/** 1, 2, 4, 8, 16, 32 and then 60 minutes after the 1st, 2nd, ... failed attempt. */
export const retryDelayMs = (attempts: number): number =>
  Math.min(60 * 60_000, 60_000 * 2 ** Math.max(0, attempts - 1));
