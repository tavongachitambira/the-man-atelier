import type { PrismaClient } from '@repo/database';
import { log } from '@/modules/platform';
import { claimDueEvents, settleEvent, type ClaimedEvent } from '../data/outbox-repository';
import { MAX_ATTEMPTS, retryDelayMs, STALE_CLAIM_MS } from '../domain/retry';

// The outbox-drain job (backend-architecture.md §3): at-least-once delivery, so handlers must tolerate a
// repeat. The notifications module knows nothing about appointments: the caller passes the handlers.

export type OutboxHandler = (event: { readonly aggregateId: string }) => Promise<void>;

export interface DrainResult {
  readonly claimed: number;
  readonly done: number;
  readonly retried: number;
  readonly failed: number;
}

export async function drainOutbox(options: {
  readonly db: PrismaClient;
  readonly now: () => number;
  readonly handlers: Readonly<Record<string, OutboxHandler>>;
  readonly limit?: number;
}): Promise<DrainResult> {
  const { db, now, handlers, limit = 20 } = options;
  const events = await claimDueEvents(db, { nowMs: now(), staleAfterMs: STALE_CLAIM_MS, limit });
  const result = { claimed: events.length, done: 0, retried: 0, failed: 0 };

  const fail = async (event: ClaimedEvent, reason: string) => {
    log('error', 'notifications.event_failed', { eventId: event.id, type: event.type, reason });
    await settleEvent(db, event, { status: 'FAILED' }, new Date(now()));
    result.failed += 1;
  };

  for (const event of events) {
    const handler = handlers[event.type];
    if (!handler) {
      await fail(event, 'no-handler');
    } else if (event.attempts > MAX_ATTEMPTS) {
      await fail(event, 'attempts-exhausted'); // a job kept dying while holding it
    } else {
      try {
        await handler({ aggregateId: event.aggregateId });
        await settleEvent(db, event, { status: 'DONE' }, new Date(now()));
        result.done += 1;
      } catch (error) {
        // The error's message may quote an address, so only its kind is logged.
        const kind = error instanceof Error ? error.name : 'unknown';
        if (event.attempts >= MAX_ATTEMPTS) {
          await fail(event, kind);
        } else {
          const nextAttemptAt = new Date(now() + retryDelayMs(event.attempts));
          log('warn', 'notifications.event_retry', {
            eventId: event.id,
            type: event.type,
            attempts: event.attempts,
          });
          await settleEvent(db, event, { status: 'PENDING', nextAttemptAt }, new Date(now()));
          result.retried += 1;
        }
      }
    }
  }
  return result;
}
