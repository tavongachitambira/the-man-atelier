import type { DbClient } from '@/modules/platform';
import { insertOutboxEventOnce, type OutboxEventRecord } from '../data/outbox-repository';

export type OutboxEventInput = OutboxEventRecord;

/**
 * Queues a side effect (an e-mail, say) in the same transaction as the change that caused it, so the two
 * succeed or fail together (ADR-0010). Queueing the same dedupe key again does nothing: `enqueued` says which.
 */
export async function enqueueOutboxEvent(
  db: DbClient,
  event: OutboxEventInput,
  atMs: number,
): Promise<{ readonly enqueued: boolean }> {
  return { enqueued: await insertOutboxEventOnce(db, event, new Date(atMs)) };
}
