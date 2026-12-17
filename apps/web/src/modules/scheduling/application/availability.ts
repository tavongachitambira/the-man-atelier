import type { PrismaClient } from '@repo/database';
import { bookingLengthMinutes, findBookableServices } from '@/modules/catalog-services';
import { getDatabase, log } from '@/modules/platform';
import { loadCalendarData, loadSchedulingSetup } from '../data/scheduling-repository';
import {
  AvailabilityInputError,
  assertValidConfig,
  computeAvailability,
} from '../domain/availability';
import { addDays, instantAt, localDateOf, type LocalDate } from '../domain/time';

// Use case: which start times can a visitor ask for, given the services they picked (FR-BKG-002)?
// The clock is injected; the engine itself never reads one.

export interface AvailabilityDeps {
  readonly db: PrismaClient;
  /** Milliseconds since the Unix epoch. */
  readonly now: () => number;
}

const defaultDeps = (): AvailabilityDeps => ({ db: getDatabase(), now: () => Date.now() });

/** The most days one request computes; the page shows two weeks at a time. */
export const MAX_DAYS_PER_REQUEST = 62;

export interface AvailabilityRequest {
  readonly serviceSlugs: readonly string[];
  /** First local date to show; clamped into [today, last bookable date]. Defaults to today. */
  readonly fromDate?: LocalDate | undefined;
  /** How many local dates to show, 1 to MAX_DAYS_PER_REQUEST. */
  readonly days: number;
}

export interface OfferedStart {
  readonly startMs: number;
}

export interface AvailabilityDay {
  readonly localDate: LocalDate;
  readonly starts: readonly OfferedStart[];
}

export type AvailabilityResult =
  | {
      readonly status: 'ok';
      readonly timeZone: string;
      readonly services: readonly {
        readonly slug: string;
        readonly name: string;
        readonly durationMinutes: number;
      }[];
      /** Sum of the services' durations, buffers excluded: what a visitor is told to expect. */
      readonly totalDurationMinutes: number;
      readonly range: {
        readonly fromDate: LocalDate;
        readonly toDate: LocalDate;
        readonly previousFromDate: LocalDate | null;
        readonly nextFromDate: LocalDate | null;
      };
      /** Only dates that have at least one offered start. */
      readonly days: readonly AvailabilityDay[];
    }
  | { readonly status: 'invalid-selection'; readonly reason: 'none' | 'too-many' | 'unknown' }
  | { readonly status: 'not-configured' };

export async function getAvailability(
  request: AvailabilityRequest,
  deps: AvailabilityDeps = defaultDeps(),
): Promise<AvailabilityResult> {
  if (!Number.isInteger(request.days) || request.days < 1 || request.days > MAX_DAYS_PER_REQUEST) {
    throw new RangeError(`days must be a whole number from 1 to ${MAX_DAYS_PER_REQUEST}`);
  }

  const lookup = await findBookableServices(request.serviceSlugs, { db: deps.db });
  if (!lookup.ok) return { status: 'invalid-selection', reason: lookup.reason };

  const setup = await loadSchedulingSetup(deps.db);
  if (!setup) return { status: 'not-configured' };
  const { config } = setup;

  try {
    assertValidConfig(config);
    const nowMs = deps.now();
    const today = localDateOf(nowMs, config.timeZone);
    const lastBookable = addDays(today, config.bookingHorizonDays);
    const requested = request.fromDate ?? today;
    const fromDate =
      requested < today ? today : requested > lastBookable ? lastBookable : requested;
    const windowEnd = addDays(fromDate, request.days - 1);
    const toDate = windowEnd > lastBookable ? lastBookable : windowEnd;

    const calendar = await loadCalendarData(deps.db, setup.staffId, {
      fromDate,
      toDate,
      fromMs: instantAt(fromDate, 0, config.timeZone),
      toMs: instantAt(addDays(toDate, 1), 0, config.timeZone),
    });
    const slots = computeAvailability({
      nowMs,
      config,
      ...calendar,
      lengthMinutes: bookingLengthMinutes(lookup.services),
      fromDate,
      toDate,
    });

    const startsByDate = new Map<LocalDate, OfferedStart[]>();
    for (const slot of slots) {
      const starts = startsByDate.get(slot.localDate);
      if (starts) starts.push({ startMs: slot.startMs });
      else startsByDate.set(slot.localDate, [{ startMs: slot.startMs }]);
    }
    // Slots are sorted, so the map's insertion order is ascending by date.
    const days: AvailabilityDay[] = [...startsByDate].map(([localDate, starts]) => ({
      localDate,
      starts,
    }));

    const previous = addDays(fromDate, -request.days);
    return {
      status: 'ok',
      timeZone: config.timeZone,
      services: lookup.services.map(({ slug, name, durationMinutes }) => ({
        slug,
        name,
        durationMinutes,
      })),
      totalDurationMinutes: lookup.services.reduce(
        (sum, service) => sum + service.durationMinutes,
        0,
      ),
      range: {
        fromDate,
        toDate,
        previousFromDate: fromDate > today ? (previous < today ? today : previous) : null,
        nextFromDate: toDate < lastBookable ? addDays(toDate, 1) : null,
      },
      days,
    };
  } catch (error) {
    // Bad settings (an unknown time zone, an impossible horizon) are a configuration fault, not a visitor
    // error: offer nothing rather than guess, and leave a stable event for the owner's operations log.
    if (error instanceof AvailabilityInputError) {
      log('error', 'scheduling.invalid_configuration', { errorName: error.name });
      return { status: 'not-configured' };
    }
    throw error;
  }
}
