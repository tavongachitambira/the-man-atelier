import { createMailpitTransport, drainOutbox, type DrainResult } from '@/modules/notifications';
import { appUrl, getDatabase, localMailSettings, log } from '@/modules/platform';
import { createAcknowledgementHandler } from './acknowledgement';
import { systemRandomBytes } from './manage-token';
import { REQUEST_ACKNOWLEDGEMENT_EVENT } from './submit-request';

/**
 * One run of the outbox-drain job with the handlers for the events that exist today (all booking's). Without
 * an e-mail transport nothing is claimed, so the messages wait instead of failing (ADR-0010, KI-30).
 */
export async function drainBookingOutbox(): Promise<
  DrainResult | { readonly status: 'no-transport' }
> {
  const mail = localMailSettings();
  if (!mail) {
    log('error', 'jobs.no_email_transport');
    return { status: 'no-transport' };
  }
  const db = getDatabase();
  const now = () => Date.now();
  return drainOutbox({
    db,
    now,
    handlers: {
      [REQUEST_ACKNOWLEDGEMENT_EVENT]: createAcknowledgementHandler({
        db,
        now,
        randomBytes: systemRandomBytes,
        transport: createMailpitTransport(mail),
        appUrl: appUrl(),
      }),
    },
  });
}
