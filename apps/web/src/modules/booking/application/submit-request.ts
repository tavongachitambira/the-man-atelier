import { Prisma, type PrismaClient } from '@repo/database';
import { appointmentRequestSchema } from '@repo/validators';
import type { ZodError } from 'zod';
import {
  bookingLengthMinutes,
  findBookableServices,
  type BookableService,
} from '@/modules/catalog-services';
import { recordCustomerContact } from '@/modules/customers';
import { enqueueOutboxEvent } from '@/modules/notifications';
import { getDatabase, log } from '@/modules/platform';
import { getAvailability, getBookableStaffId } from '@/modules/scheduling';
import {
  countOpenRequests,
  findRequestByIdempotencyKey,
  hasVerifiedContact,
  insertManageToken,
  insertRequest,
  type StoredRequest,
} from '../data/booking-repository';
import { estimateTotal, type Estimate } from '../domain/estimate';
import { PUBLIC_REF_BYTES, publicRefFromBytes } from '../domain/reference';
import { hasReachedOpenRequestCap, manageTokenExpiryMs, replyDeadlineMs } from '../domain/rules';
import type { AppointmentStatus } from '../domain/status';
import { mintManageToken, systemRandomBytes, type RandomBytes } from './manage-token';
import { hashRequest } from './request-hash';

// Use case: a guest asks for an appointment (FR-BKG-001 to FR-BKG-004, FR-BKG-006). It stores a request that
// waits for the owner, never touches the calendar (BR-BKG-001), and queues the acknowledgement e-mail in the
// same transaction. The clock and the randomness are injected.

/** The outbox event the acknowledgement handler will read; its payload is the appointment id and nothing else. */
export const REQUEST_ACKNOWLEDGEMENT_EVENT = 'appointment.request.acknowledge';

/** How many times a fresh public reference is tried if one collides with an existing request. */
const MAX_REFERENCE_ATTEMPTS = 3;
const MS_PER_DAY = 86_400_000;

export interface SubmitRequestDeps {
  readonly db: PrismaClient;
  /** Milliseconds since the Unix epoch. */
  readonly now: () => number;
  readonly randomBytes: RandomBytes;
  /** How long the owner has to reply (BR-BKG-004, Q-020: an owner decision, so the caller supplies it). */
  readonly replyWindowHours: number;
}

export const createSubmitDeps = (replyWindowHours: number): SubmitRequestDeps => ({
  db: getDatabase(),
  now: () => Date.now(),
  randomBytes: systemRandomBytes,
  replyWindowHours,
});

export interface FieldIssue {
  readonly field: string;
  readonly message: string;
}

export interface SubmittedRequest {
  readonly id: string;
  readonly publicRef: string;
  readonly status: AppointmentStatus;
  readonly replyByMs: number;
  /** The booking length: durations plus buffers (BR-BKG-011). */
  readonly totalDurationMinutes: number;
  readonly estimate: Estimate;
  readonly preferredStartsMs: readonly number[];
}

export type SubmitRequestResult =
  | {
      readonly status: 'created';
      readonly request: SubmittedRequest;
      /** The raw token for the confirmation page. Only its hash is stored. */
      readonly manageToken: string;
    }
  | {
      /** The same form was submitted again: the first request is returned, nothing new is stored. */
      readonly status: 'replayed';
      readonly request: SubmittedRequest;
      /** A fresh token if the request is still waiting for the owner; null otherwise. */
      readonly manageToken: string | null;
    }
  | { readonly status: 'invalid'; readonly issues: readonly FieldIssue[] }
  /** The idempotency key was used before with a different form (api-conventions.md: 422). */
  | { readonly status: 'idempotency-conflict' }
  | {
      readonly status: 'services-unavailable';
      readonly reason: 'none' | 'too-many' | 'unknown';
    }
  /** Positions in `preferredStarts` of times that are no longer offered. No reason is given (BR-BKG-012). */
  | { readonly status: 'slot-unavailable'; readonly unavailableIndexes: readonly number[] }
  | { readonly status: 'request-limit-reached' }
  | { readonly status: 'not-configured' };

/** Thrown inside the transaction so that it rolls back, then caught outside it. */
class RequestLimitReached extends Error {}
class DuplicateRequest extends Error {
  constructor(readonly existing: StoredRequest) {
    super('The idempotency key was already used');
  }
}

const isUniqueViolation = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

export function toIssues(error: ZodError): FieldIssue[] {
  const seen = new Set<string>();
  const issues: FieldIssue[] = [];
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form');
    const key = `${field}:${issue.message}`;
    if (!seen.has(key)) {
      seen.add(key);
      issues.push({ field, message: issue.message });
    }
  }
  return issues;
}

/** The looked-up services in the order the guest chose them, or null if one is missing. */
function inRequestedOrder(
  slugs: readonly string[],
  found: readonly BookableService[],
): BookableService[] | null {
  const bySlug = new Map(found.map((service) => [service.slug, service]));
  const ordered: BookableService[] = [];
  for (const slug of slugs) {
    const service = bySlug.get(slug);
    if (!service) return null;
    ordered.push(service);
  }
  return ordered;
}

/**
 * Is this start time offered right now for these services (BR-BKG-003)? Asked of the availability engine
 * itself, so a stale picker cannot book a time that has since been taken or fallen inside the notice period.
 * Availability takes local dates; a window of three dates around the UTC date always contains the local one.
 */
async function checkOffered(
  serviceSlugs: readonly string[],
  startMs: number,
  deps: SubmitRequestDeps,
  nowMs: number,
): Promise<'offered' | 'not-offered' | 'not-configured'> {
  if (startMs <= nowMs) return 'not-offered';
  const utcDate = new Date(startMs).toISOString().slice(0, 10);
  const fromDate = new Date(Date.parse(`${utcDate}T00:00:00Z`) - MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
  const result = await getAvailability(
    { serviceSlugs, fromDate, days: 3 },
    { db: deps.db, now: deps.now },
  );
  if (result.status === 'not-configured') return 'not-configured';
  if (result.status !== 'ok') return 'not-offered';
  return result.days.some((day) => day.starts.some((start) => start.startMs === startMs))
    ? 'offered'
    : 'not-offered';
}

function toSubmitted(stored: StoredRequest): SubmittedRequest {
  return {
    id: stored.id,
    publicRef: stored.publicRef,
    status: stored.status,
    replyByMs: stored.replyByMs,
    totalDurationMinutes: stored.totalDurationMinutes,
    estimate: { minPaise: stored.estimateMinPaise, maxPaise: stored.estimateMaxPaise },
    preferredStartsMs: stored.preferredStartsMs,
  };
}

/**
 * The same form again. An idempotency key is the browser's own secret, so it returns the first request only to
 * the same e-mail address; otherwise it is refused like any other bad key and reveals nothing.
 */
async function replay(
  existing: StoredRequest,
  identity: { readonly email: string; readonly requestHash: string },
  deps: SubmitRequestDeps,
  nowMs: number,
): Promise<SubmitRequestResult> {
  if (existing.customerEmail !== identity.email) {
    log('warn', 'booking.idempotency_key_reused');
    return {
      status: 'invalid',
      issues: [{ field: 'idempotencyKey', message: 'Reload the page and try again' }],
    };
  }
  if (existing.requestHash !== identity.requestHash) {
    log('info', 'booking.idempotency_conflict', { appointmentId: existing.id });
    return { status: 'idempotency-conflict' };
  }
  const expiresAtMs = manageTokenExpiryMs(
    existing.preferredStartsMs,
    existing.totalDurationMinutes,
  );
  let manageToken: string | null = null;
  if (existing.status === 'REQUESTED' && expiresAtMs > nowMs) {
    const minted = mintManageToken(deps.randomBytes);
    await insertManageToken(deps.db, {
      appointmentId: existing.id,
      tokenHash: minted.tokenHash,
      expiresAt: new Date(expiresAtMs),
      createdAt: new Date(nowMs),
    });
    manageToken = minted.token;
  }
  log('info', 'booking.request_replayed', { appointmentId: existing.id });
  return { status: 'replayed', request: toSubmitted(existing), manageToken };
}

export async function submitAppointmentRequest(
  input: unknown,
  deps: SubmitRequestDeps,
): Promise<SubmitRequestResult> {
  const parsed = appointmentRequestSchema.safeParse(input);
  if (!parsed.success) return { status: 'invalid', issues: toIssues(parsed.error) };
  const request = parsed.data;
  const nowMs = deps.now();
  const identity = { email: request.email, requestHash: hashRequest(request) };

  const earlier = await findRequestByIdempotencyKey(deps.db, request.idempotencyKey);
  if (earlier) return replay(earlier, identity, deps, nowMs);

  const lookup = await findBookableServices(request.serviceSlugs, { db: deps.db });
  if (!lookup.ok) return { status: 'services-unavailable', reason: lookup.reason };
  const services = inRequestedOrder(request.serviceSlugs, lookup.services);
  if (!services) return { status: 'services-unavailable', reason: 'unknown' };

  const staffId = await getBookableStaffId({ db: deps.db });
  if (!staffId) return { status: 'not-configured' };

  const verdicts = await Promise.all(
    request.preferredStarts.map((startMs) =>
      checkOffered(request.serviceSlugs, startMs, deps, nowMs),
    ),
  );
  if (verdicts.includes('not-configured')) return { status: 'not-configured' };
  const unavailableIndexes = verdicts.flatMap((verdict, index) =>
    verdict === 'offered' ? [] : [index],
  );
  if (unavailableIndexes.length > 0) return { status: 'slot-unavailable', unavailableIndexes };

  const lengthMinutes = bookingLengthMinutes(services);
  const estimate = estimateTotal(services);
  const replyByMs = replyDeadlineMs(nowMs, deps.replyWindowHours);
  const tokenExpiresAtMs = manageTokenExpiryMs(request.preferredStarts, lengthMinutes);

  for (let attempt = 1; attempt <= MAX_REFERENCE_ATTEMPTS; attempt += 1) {
    const publicRef = publicRefFromBytes(deps.randomBytes(PUBLIC_REF_BYTES));
    if (publicRef === null) continue; // the bytes ran out (about never): draw again
    const { token, tokenHash } = mintManageToken(deps.randomBytes);
    try {
      const appointmentId = await deps.db.$transaction(async (tx) => {
        const { customerId } = await recordCustomerContact(
          tx,
          { name: request.name, email: request.email, phoneE164: request.phone },
          nowMs,
        );
        // The upsert holds the customer's row lock until this transaction ends, so what follows runs for one
        // submission at a time per customer: the count below cannot be raced, and a double submit is seen.
        const duplicate = await findRequestByIdempotencyKey(tx, request.idempotencyKey);
        if (duplicate) throw new DuplicateRequest(duplicate);
        const open = await countOpenRequests(tx, customerId);
        const verified = await hasVerifiedContact(tx, customerId);
        if (hasReachedOpenRequestCap(open, verified)) throw new RequestLimitReached();

        const created = await insertRequest(tx, {
          publicRef,
          idempotencyKey: request.idempotencyKey,
          requestHash: identity.requestHash,
          customerId,
          staffId,
          createdAt: new Date(nowMs),
          replyBy: new Date(replyByMs),
          totalDurationMinutes: lengthMinutes,
          estimateMinPaise: estimate.minPaise,
          estimateMaxPaise: estimate.maxPaise,
          services: services.map((service) => ({
            serviceId: service.id,
            name: service.name,
            priceType: service.priceType,
            priceMinPaise: service.priceMinPaise,
            priceMaxPaise: service.priceMaxPaise,
            durationMinutes: service.durationMinutes,
            bufferMinutes: service.bufferMinutes,
          })),
          preferredStarts: request.preferredStarts.map((startMs) => new Date(startMs)),
          tokenHash,
          tokenExpiresAt: new Date(tokenExpiresAtMs),
        });
        await enqueueOutboxEvent(
          tx,
          {
            type: REQUEST_ACKNOWLEDGEMENT_EVENT,
            aggregateId: created.id,
            payload: { appointmentId: created.id },
            dedupeKey: `ack:${created.id}`,
          },
          nowMs,
        );
        return created.id;
      });
      log('info', 'booking.request_created', { appointmentId });
      return {
        status: 'created',
        request: {
          id: appointmentId,
          publicRef,
          status: 'REQUESTED',
          replyByMs,
          totalDurationMinutes: lengthMinutes,
          estimate,
          preferredStartsMs: request.preferredStarts,
        },
        manageToken: token,
      };
    } catch (error) {
      if (error instanceof RequestLimitReached) {
        log('info', 'booking.request_refused', { reason: 'open-request-limit' });
        return { status: 'request-limit-reached' };
      }
      if (error instanceof DuplicateRequest) return replay(error.existing, identity, deps, nowMs);
      if (!isUniqueViolation(error)) throw error;
      // A unique violation is the same form arriving twice at once, or this public reference already taken.
      const raced = await findRequestByIdempotencyKey(deps.db, request.idempotencyKey);
      if (raced) return replay(raced, identity, deps, nowMs);
    }
  }
  throw new Error('Could not allocate a unique public reference');
}
