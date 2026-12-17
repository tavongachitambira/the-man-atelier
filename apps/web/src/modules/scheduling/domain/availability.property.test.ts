import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { computeAvailability } from './availability';
import type { Weekday } from './time';
import type { AvailabilityInput, BusyEntry, DateException, WeeklyWindow } from './types';

// TC-BKG-012: the availability engine's invariants over random inputs (docs/09-testing-and-quality/unit-testing.md §2).
//
// The reference model below is deliberately a different program from the engine: it uses no Temporal, no
// date strings and no interval merging. It walks every minute of every local day with plain integer
// arithmetic, which is exact for the two fixed-offset zones used here (Asia/Kolkata, UTC+05:30, is the
// business zone; UTC is the control). Clock-change behaviour is covered by an example test instead.
//
// Scenario values are made-up numbers, not business facts (Q-010, Q-012, Q-015, Q-025 are unanswered).

const MINUTE = 60_000;
const DAY = 86_400_000;
const MINUTES_PER_DAY = 1440;

const ZONES = [
  { id: 'Asia/Kolkata', offsetMinutes: 330 },
  { id: 'UTC', offsetMinutes: 0 },
] as const;
type Zone = (typeof ZONES)[number];

// --- plain-arithmetic helpers (day number = whole local days since 1970-01-01) -------------------------------
const dayNumberOf = (date: string): number => Date.parse(`${date}T00:00:00Z`) / DAY;
const dateOfDay = (day: number): string => new Date(day * DAY).toISOString().slice(0, 10);
const weekdayOfDay = (day: number): Weekday => ((((day + 4) % 7) + 7) % 7) as Weekday; // 1970-01-01 was a Thursday
const localDayOf = (ms: number, zone: Zone): number =>
  Math.floor((ms / MINUTE + zone.offsetMinutes) / MINUTES_PER_DAY);
const localMinuteOf = (ms: number, zone: Zone): number =>
  (((ms / MINUTE + zone.offsetMinutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

/** Which minutes of a local day are working minutes: rules and extra hours opened, closures removed. */
function openMinutes(day: number, input: AvailabilityInput): boolean[] {
  const open = new Array<boolean>(MINUTES_PER_DAY).fill(false);
  const date = dateOfDay(day);
  for (const rule of input.weeklyWindows) {
    if (rule.weekday !== weekdayOfDay(day)) continue;
    if (rule.validFrom !== null && dayNumberOf(rule.validFrom) > day) continue;
    if (rule.validTo !== null && dayNumberOf(rule.validTo) < day) continue;
    for (let m = rule.startMinute; m < rule.endMinute; m += 1) open[m] = true;
  }
  const today = input.exceptions.filter((exception) => exception.localDate === date);
  for (const exception of today) {
    if (exception.kind !== 'EXTRA_HOURS') continue;
    for (let m = exception.startMinute ?? 0; m < (exception.endMinute ?? 0); m += 1) open[m] = true;
  }
  for (const exception of today) {
    if (exception.kind !== 'CLOSED') continue;
    if (exception.startMinute === null || exception.endMinute === null) open.fill(false);
    else for (let m = exception.startMinute; m < exception.endMinute; m += 1) open[m] = false;
  }
  return open;
}

/** Every offerable start, found by testing every local minute of every day in the horizon. */
function referenceStarts(input: AvailabilityInput, zone: Zone): number[] {
  const { nowMs, config, lengthMinutes } = input;
  const today = localDayOf(nowMs, zone);
  const earliest = nowMs + config.minNoticeMinutes * MINUTE;
  const starts: number[] = [];
  for (let day = today; day <= today + config.bookingHorizonDays; day += 1) {
    if (config.dailyCap !== null) {
      const appointments = input.busy.filter(
        (entry) => entry.kind === 'APPOINTMENT' && localDayOf(entry.startMs, zone) === day,
      );
      if (appointments.length >= config.dailyCap) continue;
    }
    const open = openMinutes(day, input);
    const openBefore = [0]; // openBefore[i] = number of open minutes in [0, i)
    for (const isOpen of open) openBefore.push((openBefore.at(-1) ?? 0) + (isOpen ? 1 : 0));
    for (let m = 0; m + lengthMinutes <= MINUTES_PER_DAY; m += 1) {
      if (m % config.slotGranularityMinutes !== 0) continue;
      if ((openBefore[m + lengthMinutes] ?? 0) - (openBefore[m] ?? 0) !== lengthMinutes) continue;
      const startMs = (day * MINUTES_PER_DAY + m - zone.offsetMinutes) * MINUTE;
      const endMs = startMs + lengthMinutes * MINUTE;
      if (startMs < earliest) continue;
      if (input.busy.some((entry) => startMs < entry.endMs && entry.startMs < endMs)) continue;
      starts.push(startMs);
    }
  }
  return starts;
}

// --- random scenarios ------------------------------------------------------------------------------------
interface Scenario {
  readonly zone: Zone;
  readonly input: AvailabilityInput;
}

const FIVE_MINUTES = 5 * MINUTE;
const FIRST_NOW = Date.UTC(2026, 0, 1);
const LAST_NOW = Date.UTC(2029, 11, 31);

// Random values almost never land exactly on a boundary, and boundaries are where engines go wrong. So
// "now", notice, windows and entries are often generated on a coarse grid (both zones' offsets are whole
// multiples of five minutes) so that a start can equal now + notice, an entry can end exactly where a
// booking starts, and two windows can touch.
const arbNow = fc.oneof(
  fc.integer({ min: FIRST_NOW, max: LAST_NOW }),
  fc
    .integer({ min: FIRST_NOW / FIVE_MINUTES, max: LAST_NOW / FIVE_MINUTES })
    .map((n) => n * FIVE_MINUTES),
  fc
    .integer({ min: FIRST_NOW / FIVE_MINUTES, max: LAST_NOW / FIVE_MINUTES })
    .map((n) => n * FIVE_MINUTES),
);

const arbScenario: fc.Arbitrary<Scenario> = fc
  .tuple(fc.constantFrom(...ZONES), arbNow)
  .chain(([zone, nowMs]) => {
    const today = localDayOf(nowMs, zone);

    const arbWindowShape = fc.oneof(
      fc.record({
        start: fc.integer({ min: 0, max: 1439 }),
        length: fc.integer({ min: 30, max: 720 }),
      }),
      fc.record({
        start: fc.integer({ min: 0, max: 11 }).map((n) => n * 120),
        length: fc.constantFrom(120, 240, 360),
      }),
    );
    const arbWindow: fc.Arbitrary<WeeklyWindow> = fc
      .record({
        weekday: fc.constantFrom<Weekday[]>(0, 1, 2, 3, 4, 5, 6),
        shape: arbWindowShape,
        validFromOffset: fc.option(fc.integer({ min: -3, max: 8 }), { nil: null }),
        validSpan: fc.option(fc.integer({ min: 0, max: 8 }), { nil: null }),
      })
      .map(({ weekday, shape, validFromOffset, validSpan }) => ({
        weekday,
        startMinute: shape.start,
        endMinute: Math.min(MINUTES_PER_DAY, shape.start + shape.length),
        validFrom: validFromOffset === null ? null : dateOfDay(today + validFromOffset),
        validTo: validSpan === null ? null : dateOfDay(today + (validFromOffset ?? -3) + validSpan),
      }));

    const arbException: fc.Arbitrary<DateException> = fc
      .record({
        dayOffset: fc.integer({ min: 0, max: 11 }),
        kind: fc.constantFrom<DateException['kind'][]>('CLOSED', 'EXTRA_HOURS'),
        whole: fc.boolean(),
        shape: arbWindowShape,
      })
      .map(({ dayOffset, kind, whole, shape }) => {
        const wholeDay = kind === 'CLOSED' && whole;
        return {
          localDate: dateOfDay(today + dayOffset),
          kind,
          startMinute: wholeDay ? null : shape.start,
          endMinute: wholeDay ? null : Math.min(MINUTES_PER_DAY, shape.start + shape.length),
        };
      });

    const arbBusy: fc.Arbitrary<BusyEntry> = fc
      .record({
        kind: fc.constantFrom<BusyEntry['kind'][]>('APPOINTMENT', 'BLOCK'),
        timing: fc.oneof(
          // anywhere, sometimes with stray milliseconds
          fc
            .record({
              startMinutes: fc.integer({ min: -1440, max: 13 * 1440 }),
              length: fc.integer({ min: 1, max: 480 }),
              extraMs: fc.oneof(fc.constant(0), fc.integer({ min: 0, max: MINUTE - 1 })),
            })
            .map(({ startMinutes, length, extraMs }) => ({
              startMs: nowMs + startMinutes * MINUTE + extraMs,
              endMs: nowMs + (startMinutes + length) * MINUTE + extraMs,
            })),
          // on the local five-minute grid, so it can touch a booking exactly
          fc
            .record({
              dayOffset: fc.integer({ min: 0, max: 11 }),
              minute: fc.integer({ min: 0, max: 287 }).map((n) => n * 5),
              length: fc.integer({ min: 1, max: 96 }).map((n) => n * 5),
            })
            .map(({ dayOffset, minute, length }) => {
              const startMs =
                ((today + dayOffset) * MINUTES_PER_DAY + minute - zone.offsetMinutes) * MINUTE;
              return { startMs, endMs: startMs + length * MINUTE };
            }),
        ),
      })
      .map(({ kind, timing }) => ({ kind, ...timing }));

    return fc.record({
      zone: fc.constant(zone),
      input: fc.record({
        nowMs: fc.constant(nowMs),
        config: fc.record({
          timeZone: fc.constant(zone.id),
          minNoticeMinutes: fc.oneof(
            fc.integer({ min: 0, max: 3 * 1440 }),
            fc.integer({ min: 0, max: 864 }).map((n) => n * 5),
          ),
          bookingHorizonDays: fc.integer({ min: 0, max: 10 }),
          slotGranularityMinutes: fc.constantFrom(5, 10, 15, 20, 30, 45, 60, 90),
          dailyCap: fc.option(fc.integer({ min: 1, max: 4 }), { nil: null }),
        }),
        weeklyWindows: fc.array(arbWindow, { maxLength: 10 }),
        exceptions: fc.array(arbException, { maxLength: 6 }),
        busy: fc.array(arbBusy, { maxLength: 8 }),
        lengthMinutes: fc.oneof(
          fc.integer({ min: 5, max: 240 }),
          fc.integer({ min: 1, max: 48 }).map((n) => n * 5),
        ),
      }),
    });
  });

const starts = (input: AvailabilityInput) => computeAvailability(input).map((slot) => slot.startMs);
const RUNS = { numRuns: 150 };

describe('availability engine properties (TC-BKG-012)', () => {
  it('generates scenarios that offer slots often enough to mean something', () => {
    const scenarios = fc.sample(arbScenario, { numRuns: 300, seed: 20261215 });
    const nonEmpty = scenarios.filter(({ input }) => computeAvailability(input).length > 0).length;
    // A property over empty results proves nothing. Measured 0.53 (300 scenarios, this seed) when written;
    // the threshold leaves headroom and fails if a generator change makes scenarios mostly empty.
    expect(nonEmpty / scenarios.length).toBeGreaterThan(0.35);
  });

  it('offers exactly the starts an independent minute-by-minute reference model offers', () => {
    fc.assert(
      fc.property(arbScenario, ({ zone, input }) => {
        const actual = starts(input);
        expect(actual).toEqual(referenceStarts(input, zone));
        // ascending and without duplicates
        for (let i = 1; i < actual.length; i += 1)
          expect(actual[i]).toBeGreaterThan(actual[i - 1] ?? 0);
      }),
      RUNS,
    );
  });

  it('never offers a start that overlaps an active entry', () => {
    fc.assert(
      fc.property(arbScenario, ({ input }) => {
        for (const slot of computeAvailability(input)) {
          for (const entry of input.busy) {
            expect(slot.startMs < entry.endMs && entry.startMs < slot.endMs).toBe(false);
          }
        }
      }),
      RUNS,
    );
  });

  it('offers only slots that lie inside working hours, on one local day, never across a break', () => {
    fc.assert(
      fc.property(arbScenario, ({ zone, input }) => {
        for (const slot of computeAvailability(input)) {
          const day = localDayOf(slot.startMs, zone);
          const open = openMinutes(day, input);
          const first = localMinuteOf(slot.startMs, zone);
          expect(first + input.lengthMinutes).toBeLessThanOrEqual(MINUTES_PER_DAY);
          for (let m = first; m < first + input.lengthMinutes; m += 1) expect(open[m]).toBe(true);
        }
      }),
      RUNS,
    );
  });

  it('never violates notice, horizon, granularity or the booking length', () => {
    fc.assert(
      fc.property(arbScenario, ({ zone, input }) => {
        const { config } = input;
        const today = localDayOf(input.nowMs, zone);
        for (const slot of computeAvailability(input)) {
          expect(slot.startMs).toBeGreaterThanOrEqual(
            input.nowMs + config.minNoticeMinutes * MINUTE,
          );
          const day = localDayOf(slot.startMs, zone);
          expect(day).toBeGreaterThanOrEqual(today);
          expect(day).toBeLessThanOrEqual(today + config.bookingHorizonDays);
          expect(slot.localDate).toBe(dateOfDay(day));
          expect(localMinuteOf(slot.startMs, zone) % config.slotGranularityMinutes).toBe(0);
          expect(slot.endMs - slot.startMs).toBe(input.lengthMinutes * MINUTE);
        }
      }),
      RUNS,
    );
  });

  it('shifts its output equally when every input shifts by a whole number of days', () => {
    fc.assert(
      fc.property(arbScenario, fc.integer({ min: -20, max: 20 }), ({ input }, days) => {
        const shiftDate = (date: string | null) =>
          date === null ? null : dateOfDay(dayNumberOf(date) + days);
        const shifted: AvailabilityInput = {
          ...input,
          nowMs: input.nowMs + days * DAY,
          weeklyWindows: input.weeklyWindows.map((window) => ({
            ...window,
            weekday: ((((window.weekday + days) % 7) + 7) % 7) as Weekday,
            validFrom: shiftDate(window.validFrom),
            validTo: shiftDate(window.validTo),
          })),
          exceptions: input.exceptions.map((exception) => ({
            ...exception,
            localDate: dateOfDay(dayNumberOf(exception.localDate) + days),
          })),
          busy: input.busy.map((entry) => ({
            ...entry,
            startMs: entry.startMs + days * DAY,
            endMs: entry.endMs + days * DAY,
          })),
        };
        expect(starts(shifted)).toEqual(starts(input).map((startMs) => startMs + days * DAY));
      }),
      RUNS,
    );
  });

  it('never adds availability when an entry is added', () => {
    const arbEntry: fc.Arbitrary<BusyEntry> = fc
      .record({
        kind: fc.constantFrom<BusyEntry['kind'][]>('APPOINTMENT', 'BLOCK'),
        startMs: fc.integer({ min: Date.UTC(2026, 0, 1), max: Date.UTC(2030, 0, 1) }),
        endMs: fc.constant(0),
        length: fc.integer({ min: 1, max: 600 }),
      })
      .map(({ kind, startMs, length }) => ({ kind, startMs, endMs: startMs + length * MINUTE }));
    fc.assert(
      fc.property(
        arbScenario,
        // anchor the new entry near `now` so it can actually touch the horizon
        fc.integer({ min: -2 * 1440, max: 12 * 1440 }),
        arbEntry,
        ({ input }, offsetMinutes, entry) => {
          const added: BusyEntry = {
            kind: entry.kind,
            startMs: input.nowMs + offsetMinutes * MINUTE,
            endMs: input.nowMs + offsetMinutes * MINUTE + (entry.endMs - entry.startMs),
          };
          const before = new Set(starts(input));
          const after = starts({ ...input, busy: [...input.busy, added] });
          for (const startMs of after) expect(before.has(startMs)).toBe(true);
        },
      ),
      RUNS,
    );
  });

  it('never adds availability when a setting is tightened', () => {
    fc.assert(
      fc.property(
        arbScenario,
        fc.constantFrom('notice', 'horizon', 'length', 'cap'),
        fc.integer({ min: 1, max: 600 }),
        ({ input }, which, amount) => {
          const { config } = input;
          const tightened: AvailabilityInput =
            which === 'notice'
              ? {
                  ...input,
                  config: { ...config, minNoticeMinutes: config.minNoticeMinutes + amount },
                }
              : which === 'horizon'
                ? {
                    ...input,
                    config: {
                      ...config,
                      bookingHorizonDays: Math.max(0, config.bookingHorizonDays - 1 - (amount % 3)),
                    },
                  }
                : which === 'length'
                  ? { ...input, lengthMinutes: input.lengthMinutes + amount }
                  : {
                      ...input,
                      config: {
                        ...config,
                        dailyCap:
                          config.dailyCap === null
                            ? 1 + (amount % 4)
                            : Math.max(1, config.dailyCap - 1),
                      },
                    };
          const loose = new Set(starts(input));
          const tight =
            which === 'cap' && config.dailyCap === null ? starts(tightened) : starts(tightened);
          for (const startMs of tight) expect(loose.has(startMs)).toBe(true);
        },
      ),
      RUNS,
    );
  });

  it('is deterministic and does not depend on the order of its inputs', () => {
    fc.assert(
      fc.property(arbScenario, ({ input }) => {
        const first = computeAvailability(input);
        expect(computeAvailability(input)).toEqual(first);
        const reordered: AvailabilityInput = {
          ...input,
          weeklyWindows: [...input.weeklyWindows].reverse(),
          exceptions: [...input.exceptions].reverse(),
          busy: [...input.busy].reverse(),
        };
        expect(computeAvailability(reordered)).toEqual(first);
      }),
      RUNS,
    );
  });
});
