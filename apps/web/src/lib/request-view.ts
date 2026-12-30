import { formatDay, formatDuration, formatShortInstant, formatZoneName } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { estimateText, estimateTotal } from '@/modules/booking';
import { priceLabel, type CatalogueService } from '@/modules/catalog-services';
import type { AvailabilityResult } from '@/modules/scheduling';

// Everything the request form shows, worded on the server so the browser gets strings only: no time-zone,
// money or catalogue logic is shipped to it.

export interface TimeOption {
  /** The start as epoch milliseconds, as the form posts it. */
  readonly value: string;
  readonly label: string;
}

export interface TimeDay {
  readonly label: string;
  readonly options: readonly TimeOption[];
}

export interface RequestFormView {
  readonly serviceSlugs: readonly string[];
  readonly zoneNote: string;
  readonly rangeNote: string;
  /** Only dates with at least one time. */
  readonly days: readonly TimeDay[];
  /** What the guest is told before sending (FR-BKG-003). */
  readonly review: {
    readonly services: readonly string[];
    readonly duration: string;
    readonly estimate: string;
    readonly priceFactors: readonly string[];
    readonly replyWindow: string;
  };
}

type Offered = Extract<AvailabilityResult, { status: 'ok' }>;

export function toRequestFormView(
  availability: Offered,
  /** The chosen services' catalogue entries, in the order chosen. */
  services: readonly CatalogueService[],
  replyWindowHours: number,
): RequestFormView {
  const { timeZone, range, days } = availability;
  // The zone's name at noon UTC on the first date shown: no clock is read while rendering.
  const zoneName = formatZoneName(timeZone, Date.parse(`${range.fromDate}T12:00:00Z`));

  return {
    serviceSlugs: services.map((service) => service.slug),
    zoneNote: messages.request.zone(zoneName),
    rangeNote: messages.request.range(formatDay(range.fromDate), formatDay(range.toDate)),
    days: days.map((day) => ({
      label: formatDay(day.localDate),
      options: day.starts.map((start) => ({
        value: String(start.startMs),
        label: formatShortInstant(start.startMs, timeZone),
      })),
    })),
    review: {
      services: services.map(
        (service) =>
          `${service.name}: ${formatDuration(service.durationMinutes)}, ${priceLabel(service)}`,
      ),
      duration: formatDuration(availability.totalDurationMinutes),
      estimate: estimateText(estimateTotal(services)),
      priceFactors: [...new Set(services.flatMap((service) => service.priceFactors))],
      replyWindow: messages.request.review.replyWithin(replyWindowHours),
    },
  };
}
