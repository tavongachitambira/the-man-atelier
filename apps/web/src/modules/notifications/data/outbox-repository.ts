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
