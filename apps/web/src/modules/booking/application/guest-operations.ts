import type { PrismaClient } from '@repo/database';
import { appointmentRequestSchema } from '@repo/validators';
import {
  consumeRateLimit,
  getDatabase,
  log,
  replyWindowHours as configuredReplyWindowHours,
} from '@/modules/platform';
import { looksLikeManageToken } from '../domain/token';
import { getManagedAppointment, type ManagedAppointment } from './manage-link';
import { systemRandomBytes, type RandomBytes } from './manage-token';
import { RATE_LIMIT_RULES, rateLimitKey, type RateLimitName } from './rate-limits';
import {
  submitAppointmentRequest,
  toIssues,
  type FieldIssue,
  type SubmitRequestResult,
  type SubmittedRequest,
} from './submit-request';

// What a public request may do, in order: spend a rate-limit token, validate, then run the use case
// (api-endpoints.md: submit is limited per IP and per contact, the manage link per IP and per token).
// The results carry codes and facts but no wording: the pages supply the words.

export interface RequestContext {
  /** The caller's address as the proxy reports it (platform clientIpFrom). */
  readonly ip: string;
}

export type GuestFailure =
  | { readonly ok: false; readonly code: 'RATE_LIMITED'; readonly retryAfterSeconds: number }
  | { readonly ok: false; readonly code: 'VALIDATION'; readonly fieldErrors: readonly FieldIssue[] }
  | {
      readonly ok: false;
      readonly code: 'UNPROCESSABLE';
      readonly reason: 'slot-unavailable';
      /** Positions in the preferred times that are no longer offered. */
      readonly unavailableIndexes: readonly number[];
    }
  | {
      readonly ok: false;
      readonly code: 'UNPROCESSABLE';
      readonly reason: 'request-limit-reached' | 'services-unavailable' | 'idempotency-conflict';
    }
  | { readonly ok: false; readonly code: 'UNAVAILABLE' }
  | { readonly ok: false; readonly code: 'NOT_FOUND' };

export type GuestOutcome<T> = { readonly ok: true; readonly data: T } | GuestFailure;

export interface SubmitData {
  readonly request: SubmittedRequest;
  /** For the manage link; null when a repeated submission is no longer waiting. */
  readonly manageToken: string | null;
  readonly replayed: boolean;
}

export interface ManageData {
  readonly appointment: ManagedAppointment;
  readonly firstOpen: boolean;
}

export interface GuestDeps {
  readonly db: PrismaClient;
  readonly now: () => number;
  readonly randomBytes: RandomBytes;
  /** Null when the owner has not decided it: requests are then refused as unavailable (Q-020). */
  readonly replyWindowHours: number | null;
}

export const createGuestDeps = (): GuestDeps => ({
  db: getDatabase(),
  now: () => Date.now(),
  randomBytes: systemRandomBytes,
  replyWindowHours: configuredReplyWindowHours(),
});

const NOT_FOUND = { ok: false, code: 'NOT_FOUND' } as const;

/** Null if a token was spent; the refusal otherwise. */
async function limited(
  deps: Pick<GuestDeps, 'db' | 'now'>,
  name: RateLimitName,
  subject: string,
): Promise<GuestFailure | null> {
  const decision = await consumeRateLimit(
    deps.db,
    RATE_LIMIT_RULES[name],
    rateLimitKey(name, subject),
    deps.now(),
  );
  if (decision.allowed) return null;
  log('info', 'booking.rate_limited', { limit: name });
  return { ok: false, code: 'RATE_LIMITED', retryAfterSeconds: decision.retryAfterSeconds };
}

function outcomeOf(result: SubmitRequestResult): GuestOutcome<SubmitData> {
  switch (result.status) {
    case 'created':
      return {
        ok: true,
        data: { request: result.request, manageToken: result.manageToken, replayed: false },
      };
    case 'replayed':
      return {
        ok: true,
        data: { request: result.request, manageToken: result.manageToken, replayed: true },
      };
    case 'invalid':
      return { ok: false, code: 'VALIDATION', fieldErrors: result.issues };
    case 'slot-unavailable':
      return {
        ok: false,
        code: 'UNPROCESSABLE',
        reason: 'slot-unavailable',
        unavailableIndexes: result.unavailableIndexes,
      };
    case 'services-unavailable':
      return { ok: false, code: 'UNPROCESSABLE', reason: 'services-unavailable' };
    case 'request-limit-reached':
      return { ok: false, code: 'UNPROCESSABLE', reason: 'request-limit-reached' };
    case 'idempotency-conflict':
      return { ok: false, code: 'UNPROCESSABLE', reason: 'idempotency-conflict' };
    case 'not-configured':
      return { ok: false, code: 'UNAVAILABLE' };
  }
}

/** A submitted request form. Every attempt spends from the address limit, valid or not. */
export async function handleSubmitRequest(
  input: unknown,
  context: RequestContext,
  deps: GuestDeps,
): Promise<GuestOutcome<SubmitData>> {
  const byAddress = await limited(deps, 'submitPerIp', context.ip);
  if (byAddress) return byAddress;
  const parsed = appointmentRequestSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, code: 'VALIDATION', fieldErrors: toIssues(parsed.error) };
  const byContact = await limited(deps, 'submitPerContact', parsed.data.email);
  if (byContact) return byContact;
  const { replyWindowHours } = deps;
  if (replyWindowHours === null) {
    log('error', 'booking.reply_window_not_set');
    return { ok: false, code: 'UNAVAILABLE' };
  }
  return outcomeOf(
    await submitAppointmentRequest(input, {
      db: deps.db,
      now: deps.now,
      randomBytes: deps.randomBytes,
      replyWindowHours,
    }),
  );
}

/** The POST behind a manage link: the same answer for every token that does not work (SEC-004). */
export async function handleOpenManageLink(
  token: unknown,
  context: RequestContext,
  deps: Pick<GuestDeps, 'db' | 'now'>,
): Promise<GuestOutcome<ManageData>> {
  const byAddress = await limited(deps, 'manageLinkPerIp', context.ip);
  if (byAddress) return byAddress;
  // Garbage is turned away before it can create a per-token bucket.
  if (typeof token !== 'string' || !looksLikeManageToken(token)) return NOT_FOUND;
  const byToken = await limited(deps, 'manageLinkPerToken', token);
  if (byToken) return byToken;
  const result = await getManagedAppointment(token, deps);
  if (result.status !== 'ok') return NOT_FOUND;
  return { ok: true, data: { appointment: result.appointment, firstOpen: result.firstOpen } };
}
