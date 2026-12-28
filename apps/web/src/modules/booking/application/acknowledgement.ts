import type { PrismaClient } from '@repo/database';
import { formatDuration, formatInstant, formatZoneName } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { priceLabel } from '@/modules/catalog-services';
import type { EmailTransport, OutboxHandler } from '@/modules/notifications';
import { log } from '@/modules/platform';
import { getBusinessTimeZone } from '@/modules/scheduling';
import { findRequestForNotification, insertManageToken } from '../data/booking-repository';
import { manageTokenExpiryMs } from '../domain/rules';
import { composeAcknowledgement } from './acknowledgement-email';
import { estimateText } from './estimate-text';
import { mintManageToken, type RandomBytes } from './manage-token';

export interface AcknowledgementDeps {
  readonly db: PrismaClient;
  readonly now: () => number;
  readonly randomBytes: RandomBytes;
  readonly transport: EmailTransport;
  /** The canonical origin from configuration, never taken from a request. */
  readonly appUrl: string;
}

/**
 * The outbox handler for the acknowledgement. It mints the manage token now, because only hashes are stored
 * (ADR-0010 notes). Delivery is at-least-once, so a retry sends again with another token; all of a
 * request's tokens expire together. Nothing is sent once the owner has answered or the guest withdrew.
 */
export const createAcknowledgementHandler =
  (deps: AcknowledgementDeps): OutboxHandler =>
  async ({ aggregateId }) => {
    const request = await findRequestForNotification(deps.db, aggregateId);
    const nowMs = deps.now();
    const expiresAtMs = request
      ? manageTokenExpiryMs(request.preferredStartsMs, request.totalDurationMinutes)
      : 0;
    if (
      !request ||
      request.status !== 'REQUESTED' ||
      request.customerErased ||
      expiresAtMs <= nowMs
    ) {
      log('info', 'booking.acknowledgement_skipped', { appointmentId: aggregateId });
      return;
    }
    const { token, tokenHash } = mintManageToken(deps.randomBytes);
    await insertManageToken(deps.db, {
      appointmentId: request.id,
      tokenHash,
      expiresAt: new Date(expiresAtMs),
      createdAt: new Date(nowMs),
    });
    const timeZone = await getBusinessTimeZone({ db: deps.db });
    const at = (instantMs: number) => formatInstant(instantMs, timeZone);
    await deps.transport.send({
      to: request.customerEmail,
      ...composeAcknowledgement({
        reference: request.publicRef,
        replyBy: at(request.replyByMs),
        times: request.preferredStartsMs.map((startMs, index) => ({
          label: index === 0 ? messages.manage.preferred : messages.manage.alternate(index),
          when: at(startMs),
        })),
        services: request.services.map((service) => ({
          name: service.name,
          duration: formatDuration(service.durationMinutes),
          price: priceLabel(service),
        })),
        estimate: estimateText({
          minPaise: request.estimateMinPaise,
          maxPaise: request.estimateMaxPaise,
        }),
        zone: messages.email.acknowledgement.zone(
          formatZoneName(timeZone, request.preferredStartsMs[0] ?? nowMs),
        ),
        link: new URL(`/manage/${token}`, deps.appUrl).toString(),
      }),
    });
  };
