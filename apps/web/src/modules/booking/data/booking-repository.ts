import type { DbClient } from '@/modules/platform';
import { OPEN_REQUEST_STATUSES, type AppointmentStatus } from '../domain/status';

// The only place in this module that touches the database. It stores and reads facts and decides nothing.

export interface StoredRequest {
  readonly id: string;
  readonly publicRef: string;
  readonly status: AppointmentStatus;
  /** Lower-case. */
  readonly customerEmail: string;
  /** SHA-256 of the form that made the request. */
  readonly requestHash: string;
  readonly replyByMs: number;
  readonly totalDurationMinutes: number;
  readonly estimateMinPaise: number | null;
  readonly estimateMaxPaise: number | null;
  /** In order of preference. */
  readonly preferredStartsMs: readonly number[];
}

export async function findRequestByIdempotencyKey(
  db: DbClient,
  idempotencyKey: string,
): Promise<StoredRequest | null> {
  const row = await db.appointment.findUnique({
    where: { idempotencyKey },
    select: {
      id: true,
      publicRef: true,
      status: true,
      requestHash: true,
      replyBy: true,
      totalDurationMinutes: true,
      estimateMinPaise: true,
      estimateMaxPaise: true,
      customer: { select: { email: true } },
      preferences: { select: { startAt: true }, orderBy: { rank: 'asc' } },
    },
  });
  if (!row) return null;
  return {
    id: row.id,
    publicRef: row.publicRef,
    status: row.status,
    customerEmail: row.customer.email.toLowerCase(),
    requestHash: row.requestHash,
    replyByMs: row.replyBy.getTime(),
    totalDurationMinutes: row.totalDurationMinutes,
    estimateMinPaise: row.estimateMinPaise,
    estimateMaxPaise: row.estimateMaxPaise,
    preferredStartsMs: row.preferences.map((preference) => preference.startAt.getTime()),
  };
}

/** Requests of one customer that are still waiting for an answer. */
export async function countOpenRequests(db: DbClient, customerId: string): Promise<number> {
  return db.appointment.count({
    where: { customerId, status: { in: [...OPEN_REQUEST_STATUSES] } },
  });
}

/** A contact is verified once any of its requests has had its manage link opened (BR-BKG-005). */
export async function hasVerifiedContact(db: DbClient, customerId: string): Promise<boolean> {
  const verified = await db.appointment.findFirst({
    where: { customerId, contactVerifiedAt: { not: null } },
    select: { id: true },
  });
  return verified !== null;
}

export interface ServiceLine {
  readonly serviceId: string;
  readonly name: string;
  readonly priceType: 'FIXED' | 'FROM' | 'RANGE' | 'CONSULTATION';
  readonly priceMinPaise: number | null;
  readonly priceMaxPaise: number | null;
  readonly durationMinutes: number;
  readonly bufferMinutes: number;
}

export interface NewRequest {
  readonly publicRef: string;
  readonly idempotencyKey: string;
  readonly requestHash: string;
  readonly customerId: string;
  readonly staffId: string;
  readonly createdAt: Date;
  readonly replyBy: Date;
  readonly totalDurationMinutes: number;
  readonly estimateMinPaise: number | null;
  readonly estimateMaxPaise: number | null;
  /** In the order the guest chose them; position 1 is the first. */
  readonly services: readonly ServiceLine[];
  /** The preferred time first, then the alternates. */
  readonly preferredStarts: readonly Date[];
  readonly tokenHash: string;
  readonly tokenExpiresAt: Date;
}

/** The request with its service lines, preferred times and first manage token. Writes nothing to the calendar. */
export async function insertRequest(
  db: DbClient,
  request: NewRequest,
): Promise<{ readonly id: string }> {
  return db.appointment.create({
    data: {
      publicRef: request.publicRef,
      idempotencyKey: request.idempotencyKey,
      requestHash: request.requestHash,
      replyBy: request.replyBy,
      totalDurationMinutes: request.totalDurationMinutes,
      estimateMinPaise: request.estimateMinPaise,
      estimateMaxPaise: request.estimateMaxPaise,
      createdAt: request.createdAt,
      updatedAt: request.createdAt,
      customer: { connect: { id: request.customerId } },
      staff: { connect: { id: request.staffId } },
      services: {
        create: request.services.map((line, index) => ({
          position: index + 1,
          ...line,
          createdAt: request.createdAt,
        })),
      },
      preferences: {
        create: request.preferredStarts.map((startAt, index) => ({
          rank: index + 1,
          startAt,
          createdAt: request.createdAt,
        })),
      },
      manageTokens: {
        create: {
          tokenHash: request.tokenHash,
          expiresAt: request.tokenExpiresAt,
          createdAt: request.createdAt,
          updatedAt: request.createdAt,
        },
      },
    },
    select: { id: true },
  });
}

export async function insertManageToken(
  db: DbClient,
  token: {
    readonly appointmentId: string;
    readonly tokenHash: string;
    readonly expiresAt: Date;
    readonly createdAt: Date;
  },
): Promise<void> {
  await db.manageToken.create({
    data: { ...token, updatedAt: token.createdAt },
  });
}

/** What the acknowledgement needs: read when the message is sent, never copied into the outbox. */
export async function findRequestForNotification(db: DbClient, appointmentId: string) {
  const row = await db.appointment.findUnique({
    where: { id: appointmentId },
    select: {
      id: true,
      publicRef: true,
      status: true,
      replyBy: true,
      totalDurationMinutes: true,
      estimateMinPaise: true,
      estimateMaxPaise: true,
      customer: { select: { email: true, erasedAt: true } },
      services: {
        select: {
          name: true,
          priceType: true,
          priceMinPaise: true,
          priceMaxPaise: true,
          durationMinutes: true,
        },
        orderBy: { position: 'asc' },
      },
      preferences: { select: { startAt: true }, orderBy: { rank: 'asc' } },
    },
  });
  if (!row) return null;
  const { customer, preferences, replyBy, ...request } = row;
  return {
    ...request,
    customerEmail: customer.email,
    customerErased: customer.erasedAt !== null,
    replyByMs: replyBy.getTime(),
    preferredStartsMs: preferences.map((preference) => preference.startAt.getTime()),
  };
}
