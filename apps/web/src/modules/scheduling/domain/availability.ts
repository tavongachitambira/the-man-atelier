import {
  addDays,
  assertTimeZone,
  instantAt,
  isLocalDate,
  localDateOf,
  MINUTES_PER_DAY,
  MS_PER_MINUTE,
  weekdayOf,
  type EpochMs,
  type LocalDate,
} from './time';
import type {
  AvailabilityConfig,
  AvailabilityInput,
  BusyEntry,
  DateException,
  Slot,
  WeeklyWindow,
} from './types';

// The availability engine (BR-BKG-003, FR-BKG-002, ADR-0006 and ADR-0011).
//
// Pure: no database, no clock (the caller passes `nowMs`), no framework. Instants are UTC milliseconds; the
// business time zone is configuration. All ranges are half-open [start, end), the same as the overlap
// constraint on schedule_entry, so an entry that ends exactly when a booking starts does not block it.
//
// A start is offered when ALL of these hold:
//   1. its local date is today or later and no later than today + bookingHorizonDays;
//   2. it is at or after now + minNoticeMinutes;
//   3. it is on the slot grid: a multiple of slotGranularityMinutes after local midnight;
//   4. [start, start + lengthMinutes) lies inside ONE working window, so a booking never spans a break
//      or the end of the day (the length includes the buffer, BR-BKG-003);
//   5. it overlaps no active schedule entry;
//   6. its local date has not reached the daily cap of appointments, when a cap is set.
//
// Working windows for a local date: the weekly windows that apply on that date (weekday and validity range),
// plus EXTRA_HOURS exceptions, minus CLOSED exceptions; a whole-day CLOSED wins over everything.
//
// Known limit, by design: where clocks change, a local time that does not exist resolves to the first valid
// instant after the gap and a local time that happens twice is offered once (see time.ts). The business
// time zone, Asia/Kolkata, has no such changes; the rule keeps the engine correct if that ever changes.

/** Upper bound on the horizon the engine will compute; the settings form must enforce the same bound. */
export const MAX_BOOKING_HORIZON_DAYS = 3660;

export class AvailabilityInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AvailabilityInputError';
  }
}

const isInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value);

function fail(message: string): never {
  throw new AvailabilityInputError(message);
}

function assertMinuteRange(label: string, start: number, end: number): void {
  if (!isInteger(start) || !isInteger(end) || start < 0 || end > MINUTES_PER_DAY || end <= start) {
    fail(`${label}: minutes must be integers with 0 <= start < end <= ${MINUTES_PER_DAY}`);
  }
}

/** Checks the scheduling settings alone; the use case calls this before it reads the clock or the calendar. */
export function assertValidConfig(config: AvailabilityConfig): void {
  try {
    assertTimeZone(config.timeZone);
  } catch {
    fail(`unknown time zone: ${config.timeZone}`);
  }
  if (!isInteger(config.minNoticeMinutes) || config.minNoticeMinutes < 0) {
    fail('minNoticeMinutes must be an integer >= 0');
  }
  if (
    !isInteger(config.bookingHorizonDays) ||
    config.bookingHorizonDays < 0 ||
    config.bookingHorizonDays > MAX_BOOKING_HORIZON_DAYS
  ) {
    fail(`bookingHorizonDays must be an integer from 0 to ${MAX_BOOKING_HORIZON_DAYS}`);
  }
  if (!isInteger(config.slotGranularityMinutes) || config.slotGranularityMinutes <= 0) {
    fail('slotGranularityMinutes must be an integer > 0');
  }
  if (config.dailyCap !== null && (!isInteger(config.dailyCap) || config.dailyCap <= 0)) {
    fail('dailyCap must be null or an integer > 0');
  }
}

function assertValidInput(input: AvailabilityInput): void {
  const { nowMs, config, lengthMinutes } = input;
  if (!isInteger(nowMs)) fail('nowMs must be an integer number of milliseconds');
  assertValidConfig(config);
  if (!isInteger(lengthMinutes) || lengthMinutes <= 0) fail('lengthMinutes must be an integer > 0');

  for (const window of input.weeklyWindows) {
    if (!isInteger(window.weekday) || window.weekday < 0 || window.weekday > 6) {
      fail('weekly window: weekday must be an integer from 0 to 6');
    }
    assertMinuteRange('weekly window', window.startMinute, window.endMinute);
    for (const date of [window.validFrom, window.validTo]) {
      if (date !== null && !isLocalDate(date)) fail(`weekly window: invalid date ${date}`);
    }
    if (window.validFrom !== null && window.validTo !== null && window.validTo < window.validFrom) {
      fail('weekly window: validTo is before validFrom');
    }
  }
  for (const exception of input.exceptions) {
    if (!isLocalDate(exception.localDate)) fail(`exception: invalid date ${exception.localDate}`);
    const { startMinute, endMinute } = exception;
    if (startMinute === null || endMinute === null) {
      if (startMinute !== endMinute || exception.kind !== 'CLOSED') {
        fail('exception: only CLOSED may omit its times, and then both must be omitted');
      }
    } else {
      assertMinuteRange('exception', startMinute, endMinute);
    }
  }
  for (const entry of input.busy) {
    if (!isInteger(entry.startMs) || !isInteger(entry.endMs) || entry.endMs <= entry.startMs) {
      fail('busy entry: startMs and endMs must be integers with endMs > startMs');
    }
  }
  for (const date of [input.fromDate, input.toDate]) {
    if (date !== undefined && !isLocalDate(date)) fail(`invalid date range bound ${date}`);
  }
}

type MinuteRange = readonly [start: number, end: number];

/** Sorts and merges ranges that overlap or touch ([10:00, 13:00) and [13:00, 15:00) are one window). */
function mergeRanges(ranges: readonly MinuteRange[]): MinuteRange[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [];
  for (const [start, end] of sorted) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

function subtractRange(ranges: readonly MinuteRange[], cut: MinuteRange): MinuteRange[] {
  const result: MinuteRange[] = [];
  for (const [start, end] of ranges) {
    if (cut[1] <= start || cut[0] >= end) {
      result.push([start, end]);
      continue;
    }
    if (start < cut[0]) result.push([start, cut[0]]);
    if (cut[1] < end) result.push([cut[1], end]);
  }
  return result;
}

function appliesOn(window: WeeklyWindow, date: LocalDate): boolean {
  return (
    window.weekday === weekdayOf(date) &&
    (window.validFrom === null || window.validFrom <= date) &&
    (window.validTo === null || date <= window.validTo)
  );
}

function workingRangesOn(
  date: LocalDate,
  weeklyWindows: readonly WeeklyWindow[],
  exceptions: readonly DateException[],
): MinuteRange[] {
  const todays = exceptions.filter((exception) => exception.localDate === date);
  if (todays.some((e) => e.kind === 'CLOSED' && e.startMinute === null)) return [];

  const open: MinuteRange[] = weeklyWindows
    .filter((window) => appliesOn(window, date))
    .map((window) => [window.startMinute, window.endMinute]);
  for (const exception of todays) {
    if (
      exception.kind === 'EXTRA_HOURS' &&
      exception.startMinute !== null &&
      exception.endMinute !== null
    ) {
      open.push([exception.startMinute, exception.endMinute]);
    }
  }
  let ranges = mergeRanges(open);
  for (const exception of todays) {
    if (
      exception.kind === 'CLOSED' &&
      exception.startMinute !== null &&
      exception.endMinute !== null
    ) {
      ranges = subtractRange(ranges, [exception.startMinute, exception.endMinute]);
    }
  }
  return ranges;
}

const overlaps = (startMs: EpochMs, endMs: EpochMs, entry: BusyEntry): boolean =>
  startMs < entry.endMs && entry.startMs < endMs;

/** Every start the stylist could be asked to take, in ascending order, without duplicates. */
export function computeAvailability(input: AvailabilityInput): Slot[] {
  assertValidInput(input);
  const { nowMs, config, lengthMinutes, weeklyWindows, exceptions, busy } = input;
  const timeZone = config.timeZone;

  const today = localDateOf(nowMs, timeZone);
  const lastBookable = addDays(today, config.bookingHorizonDays);
  const firstDate = input.fromDate !== undefined && input.fromDate > today ? input.fromDate : today;
  const lastDate =
    input.toDate !== undefined && input.toDate < lastBookable ? input.toDate : lastBookable;
  if (firstDate > lastDate) return [];

  const earliestStartMs = nowMs + config.minNoticeMinutes * MS_PER_MINUTE;
  const lengthMs = lengthMinutes * MS_PER_MINUTE;
  const grid = config.slotGranularityMinutes;

  const appointmentsStartingOn = new Map<LocalDate, number>();
  if (config.dailyCap !== null) {
    for (const entry of busy) {
      if (entry.kind !== 'APPOINTMENT') continue;
      const date = localDateOf(entry.startMs, timeZone);
      appointmentsStartingOn.set(date, (appointmentsStartingOn.get(date) ?? 0) + 1);
    }
  }

  const slots: Slot[] = [];
  for (let date = firstDate; date <= lastDate; date = addDays(date, 1)) {
    if (config.dailyCap !== null && (appointmentsStartingOn.get(date) ?? 0) >= config.dailyCap) {
      continue;
    }
    for (const [windowStart, windowEnd] of workingRangesOn(date, weeklyWindows, exceptions)) {
      const windowEndMs = instantAt(date, windowEnd, timeZone);
      for (let minute = Math.ceil(windowStart / grid) * grid; minute < windowEnd; minute += grid) {
        const startMs = instantAt(date, minute, timeZone);
        const endMs = startMs + lengthMs;
        if (endMs > windowEndMs || startMs < earliestStartMs) continue;
        if (busy.some((entry) => overlaps(startMs, endMs, entry))) continue;
        slots.push({ startMs, endMs, localDate: date });
      }
    }
  }

  // Where clocks change, two local minutes can map to one instant; keep each start once.
  slots.sort((a, b) => a.startMs - b.startMs);
  const unique: Slot[] = [];
  for (const slot of slots) {
    if (unique.at(-1)?.startMs !== slot.startMs) unique.push(slot);
  }
  return unique;
}
