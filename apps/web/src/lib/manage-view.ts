import { priceLabel } from '@/components/price-label';
import { formatDuration, formatZoneName } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import type { ManagedAppointment } from '@/modules/booking';
import type { PricedService } from '@/modules/catalog-services';
import { formatInstant } from './instant';

// Server side only (it uses the catalogue's price wording). The client receives finished strings.

export interface ManageView {
  readonly reference: string;
  readonly status: string;
  readonly sent: string;
  /** Only while the request is waiting for an answer. */
  readonly replyBy: string | null;
  readonly times: readonly { readonly label: string; readonly when: string }[];
  readonly services: readonly {
    readonly name: string;
    readonly duration: string;
    readonly price: string;
  }[];
  readonly estimate: string;
  readonly zone: string;
}

/** The estimate in the same words as a service's price: an exact figure, a range, "from", or a consultation. */
function estimateText({ minPaise, maxPaise }: ManagedAppointment['estimate']): string {
  const priced: PricedService =
    minPaise === null
      ? { priceType: 'CONSULTATION', priceMinPaise: null, priceMaxPaise: null }
      : maxPaise === null
        ? { priceType: 'FROM', priceMinPaise: minPaise, priceMaxPaise: null }
        : minPaise === maxPaise
          ? { priceType: 'FIXED', priceMinPaise: minPaise, priceMaxPaise: maxPaise }
          : { priceType: 'RANGE', priceMinPaise: minPaise, priceMaxPaise: maxPaise };
  return priceLabel(priced);
}

export function toManageView(appointment: ManagedAppointment, timeZone: string): ManageView {
  const text = messages.manage;
  const at = (instantMs: number) => formatInstant(instantMs, timeZone);
  return {
    reference: appointment.publicRef,
    status: text.statuses[appointment.status],
    sent: at(appointment.submittedAtMs),
    replyBy: appointment.status === 'REQUESTED' ? at(appointment.replyByMs) : null,
    times: appointment.preferredStartsMs.map((startMs, index) => ({
      label: index === 0 ? text.preferred : text.alternate(index),
      when: at(startMs),
    })),
    services: appointment.services.map((service) => ({
      name: service.name,
      duration: formatDuration(service.durationMinutes),
      price: priceLabel(service),
    })),
    estimate: estimateText(appointment.estimate),
    zone: text.zone(
      formatZoneName(timeZone, appointment.preferredStartsMs[0] ?? appointment.submittedAtMs),
    ),
  };
}
