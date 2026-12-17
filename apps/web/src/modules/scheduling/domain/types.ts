import type { EpochMs, LocalDate, Weekday } from './time';

// Plain data in, plain data out: the availability engine has no database, no clock and no framework.

/** Scheduling settings (business_profile). `timeZone` is the business time zone, an IANA name. */
export interface AvailabilityConfig {
  readonly timeZone: string;
  /** A start is offered only at or after now + this many minutes. */
  readonly minNoticeMinutes: number;
  /** Starts are offered on local dates from today through today + this many days, inclusive. */
  readonly bookingHorizonDays: number;
  /** Offered starts fall on multiples of this many minutes after local midnight. */
  readonly slotGranularityMinutes: number;
  /** Maximum active appointments per local day (by start time); null means no cap. */
  readonly dailyCap: number | null;
}

/** One weekly working window (availability_rule). Minutes are local, half-open [start, end). */
export interface WeeklyWindow {
  readonly weekday: Weekday;
  readonly startMinute: number;
  readonly endMinute: number;
  /** Inclusive local dates; null means unbounded. */
  readonly validFrom: LocalDate | null;
  readonly validTo: LocalDate | null;
}

/**
 * A local date that departs from the weekly windows (availability_exception).
 * CLOSED without times closes the whole day; CLOSED with times closes that part; EXTRA_HOURS adds time.
 */
export interface DateException {
  readonly localDate: LocalDate;
  readonly kind: 'CLOSED' | 'EXTRA_HOURS';
  readonly startMinute: number | null;
  readonly endMinute: number | null;
}

/** An active schedule entry: it blocks [startMs, endMs). Only appointments count toward the daily cap. */
export interface BusyEntry {
  readonly kind: 'APPOINTMENT' | 'BLOCK';
  readonly startMs: EpochMs;
  readonly endMs: EpochMs;
}

export interface AvailabilityInput {
  /** The injected clock: the engine never reads one. */
  readonly nowMs: EpochMs;
  readonly config: AvailabilityConfig;
  readonly weeklyWindows: readonly WeeklyWindow[];
  readonly exceptions: readonly DateException[];
  readonly busy: readonly BusyEntry[];
  /** Calendar time the booking needs, buffers included (BR-BKG-011). */
  readonly lengthMinutes: number;
  /** Optional inclusive range of local dates to compute, intersected with the booking horizon. */
  readonly fromDate?: LocalDate | undefined;
  readonly toDate?: LocalDate | undefined;
}

/** An offerable start. `endMs` is the end of the blocked interval, buffer included. */
export interface Slot {
  readonly startMs: EpochMs;
  readonly endMs: EpochMs;
  readonly localDate: LocalDate;
}
