import type { PrismaClient } from '@repo/database';
import type { DbClient } from '@/modules/platform';

export interface OutboxEventRecord {
  readonly type: string;
  readonly aggregateId: string;
  /** Identifiers only (ADR-0010 notes): personal data and tokens are read or minted when the message is sent. */
  readonly payload: Readonly<Record<string, string>>;
  readonly dedupeKey: string;
}

/** INSERT ... ON CONFLICT (dedupe_key) DO NOTHING: true if a row was added, false if the effect was already queued. */
export async function insertOutboxEventOnce(
  db: DbClient,
  event: OutboxEventRecord,
  at: Date,
): Promise<boolean> {
  const { count } = await db.outboxEvent.createMany({
    data: [
      {
        type: event.type,
        aggregateId: event.aggregateId,
        payload: event.payload,
        dedupeKey: event.dedupeKey,
        nextAttemptAt: at,
        createdAt: at,
        updatedAt: at,
      },
    ],
    skipDuplicates: true,
  });
  return count === 1;
}

export interface ClaimedEvent {
  readonly id: string;
  readonly type: string;
  readonly aggregateId: string;
  /** Attempts including this one. */
  readonly attempts: number;
  /** When this claim was made: a later claim of the same event has another value (a fencing token). */
  readonly claimedAt: Date;
}

/**
 * Takes up to `limit` due events (or events whose claim has gone stale) and marks them PROCESSING in one
 * statement. FOR UPDATE SKIP LOCKED lets two jobs run at once without taking the same event.
 */
export async function claimDueEvents(
  db: PrismaClient,
  options: { readonly nowMs: number; readonly staleAfterMs: number; readonly limit: number },
): Promise<ClaimedEvent[]> {
  const at = new Date(options.nowMs);
  const staleBefore = new Date(options.nowMs - options.staleAfterMs);
  const rows = await db.$queryRaw<
    { id: string; type: string; aggregate_id: string; attempts: number }[]
  >`
    UPDATE outbox_event
    SET status = 'PROCESSING', locked_at = ${at}::timestamptz, attempts = attempts + 1, updated_at = ${at}::timestamptz
    WHERE id IN (
      SELECT id FROM outbox_event
      WHERE (status = 'PENDING' AND next_attempt_at <= ${at}::timestamptz)
         OR (status = 'PROCESSING' AND locked_at <= ${staleBefore}::timestamptz)
      ORDER BY next_attempt_at, id
      FOR UPDATE SKIP LOCKED
      LIMIT ${options.limit}
    )
    RETURNING id, type, aggregate_id, attempts`;
  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    aggregateId: row.aggregate_id,
    attempts: row.attempts,
    claimedAt: at,
  }));
}

/** Records the outcome of a claim. A claim that has since been taken over is left alone. */
export async function settleEvent(
  db: PrismaClient,
  event: Pick<ClaimedEvent, 'id' | 'claimedAt'>,
  outcome:
    | { readonly status: 'DONE' }
    | { readonly status: 'FAILED' }
    | { readonly status: 'PENDING'; readonly nextAttemptAt: Date },
  at: Date,
): Promise<boolean> {
  const { count } = await db.outboxEvent.updateMany({
    where: { id: event.id, status: 'PROCESSING', lockedAt: event.claimedAt },
    data: {
      status: outcome.status,
      lockedAt: null,
      updatedAt: at,
      ...(outcome.status === 'PENDING' ? { nextAttemptAt: outcome.nextAttemptAt } : {}),
    },
  });
  return count === 1;
}
