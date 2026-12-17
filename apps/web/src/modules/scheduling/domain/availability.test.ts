import { describe, expect, it } from 'vitest';
import {
  AvailabilityInputError,
  computeAvailability,
  MAX_BOOKING_HORIZON_DAYS,
} from './availability';
import type { Weekday } from './time';
import type {
  AvailabilityConfig,
  AvailabilityInput,
  BusyEntry,
  DateException,
  Slot,
  WeeklyWindow,
} from './types';

// Example-based tests of the availability engine with a fixed clock (docs/09-testing-and-quality/unit-testing.md).
// Fixtures are made-up development values, not business facts (Q-010, Q-012 and Q-015 are unanswered).
// The expected times below are worked out by hand; `istClock` reads them with plain arithmetic, not the engine's helpers.

const KOLKATA = 'Asia/Kolkata';
/** Tuesday 2026-12-15, 10:00 in India. */
const NOW = Date.UTC(2026, 11, 15, 4, 30);

const CONFIG: AvailabilityConfig = {
  timeZone: KOLKATA,
  minNoticeMinutes: 0,
  bookingHorizonDays: 7,
  slotGranularityMinutes: 30,
  dailyCap: null,
};

const hm = (hours: number, minutes = 0) => hours * 60 + minutes;
const window = (
  weekday: Weekday,
  startMinute: number,
  endMinute: number,
  validFrom: string | null = null,
  validTo: string | null = null,
): WeeklyWindow => ({ weekday, startMinute, endMinute, validFrom, validTo });

/** Tuesday to Saturday, 10:00 to 13:00 and 14:00 to 18:00. */
const HOURS: WeeklyWindow[] = ([2, 3, 4, 5, 6] as const).flatMap((day) => [
  window(day, hm(10), hm(13)),
  window(day, hm(14), hm(18)),
]);

const input = (over: Partial<AvailabilityInput> = {}): AvailabilityInput => ({
  nowMs: NOW,
  config: CONFIG,
  weeklyWindows: HOURS,
  exceptions: [],
  busy: [],
  lengthMinutes: 60,
  ...over,
});

const withConfig = (over: Partial<AvailabilityConfig>) => input({ config: { ...CONFIG, ...over } });

const istClock = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(11, 16);
const startsOn = (slots: readonly Slot[], date: string) =>
  slots.filter((slot) => slot.localDate === date).map((slot) => istClock(slot.startMs));
const datesOf = (slots: readonly Slot[]) => [...new Set(slots.map((slot) => slot.localDate))];

const ist = (date: string, hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  const [y = 0, mo = 1, d = 1] = date.split('-').map(Number);
  return Date.UTC(y, mo - 1, d, h, m) - 330 * 60_000;
};
const block = (
  date: string,
  from: string,
  to: string,
  kind: BusyEntry['kind'] = 'BLOCK',
): BusyEntry => ({
  kind,
  startMs: ist(date, from),
  endMs: ist(date, to),
});

const WEDNESDAY = '2026-12-16';

describe('computeAvailability: hours, length and grid', () => {
  it('offers every grid start whose whole length fits inside a working window', () => {
    const slots = computeAvailability(input());
    expect(startsOn(slots, WEDNESDAY)).toEqual([
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '14:00',
      '14:30',
      '15:00',
      '15:30',
      '16:00',
      '16:30',
      '17:00',
    ]);
    // Sunday and Monday are not working days; the horizon runs through Tuesday 2026-12-22.
    expect(datesOf(slots)).toEqual([
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-22',
    ]);
  });

  it('counts the buffer inside the booking length (BR-BKG-003)', () => {
    // 60 minutes of service plus a 15 minute buffer: the buffer must also fit before the window closes.
    const slots = computeAvailability(input({ lengthMinutes: 75 }));
    expect(startsOn(slots, WEDNESDAY)).toEqual([
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '14:00',
      '14:30',
      '15:00',
      '15:30',
      '16:00',
      '16:30',
    ]);
  });

  it('never offers a start whose booking would cross the midday break', () => {
    const slots = computeAvailability(input({ lengthMinutes: 90 }));
    expect(startsOn(slots, WEDNESDAY)).toEqual([
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '14:00',
      '14:30',
      '15:00',
      '15:30',
      '16:00',
      '16:30',
    ]);
  });

  it('merges windows that touch, so a long booking may run through the join', () => {
    const touching = [window(3, hm(10), hm(13)), window(3, hm(13), hm(15))];
    const slots = computeAvailability(input({ weeklyWindows: touching, lengthMinutes: 240 }));
    expect(startsOn(slots, WEDNESDAY)).toEqual(['10:00', '10:30', '11:00']);
  });

  it('offers nothing when the booking is longer than any window', () => {
    expect(computeAvailability(input({ lengthMinutes: 300 }))).toEqual([]);
  });

  it('aligns starts to the grid after local midnight, not to the window start', () => {
    const odd = [window(3, hm(10, 10), hm(12))];
    const slots = computeAvailability({
      ...withConfig({ slotGranularityMinutes: 20 }),
      weeklyWindows: odd,
      lengthMinutes: 30,
    });
    expect(startsOn(slots, WEDNESDAY)).toEqual(['10:20', '10:40', '11:00', '11:20']);
  });

  it('reports the end of the blocked interval, buffer included', () => {
    const [first] = computeAvailability(input({ lengthMinutes: 75 }));
    expect(first && first.endMs - first.startMs).toBe(75 * 60_000);
  });
});

describe('computeAvailability: notice and horizon', () => {
  it('offers a start exactly at now + minimum notice, and nothing earlier', () => {
    // Now is 10:00, notice 120 minutes: the earliest start is 12:00 (and 12:00 + 60 fits before 13:00).
    const slots = computeAvailability(withConfig({ minNoticeMinutes: 120 }));
    expect(startsOn(slots, '2026-12-15')).toEqual([
      '12:00',
      '14:00',
      '14:30',
      '15:00',
      '15:30',
      '16:00',
      '16:30',
      '17:00',
    ]);
  });

  it('skips the first start that is one minute short of the notice', () => {
    const slots = computeAvailability(withConfig({ minNoticeMinutes: 121 }));
    expect(startsOn(slots, '2026-12-15')[0]).toBe('14:00');
  });

  it('offers a start at the current instant when the notice is zero', () => {
    expect(startsOn(computeAvailability(input()), '2026-12-15')[0]).toBe('10:00');
  });

  it('includes today plus the horizon days, and no later date', () => {
    expect(datesOf(computeAvailability(withConfig({ bookingHorizonDays: 0 })))).toEqual([
      '2026-12-15',
    ]);
    expect(datesOf(computeAvailability(withConfig({ bookingHorizonDays: 1 })))).toEqual([
      '2026-12-15',
      '2026-12-16',
    ]);
  });

  it('uses the local date of now, not the UTC date', () => {
    // 2026-12-15 20:00 UTC is already 01:30 on 2026-12-16 in India.
    const lateUtc = Date.UTC(2026, 11, 15, 20, 0);
    const slots = computeAvailability(
      input({ nowMs: lateUtc, config: { ...CONFIG, bookingHorizonDays: 0 } }),
    );
    expect(datesOf(slots)).toEqual([WEDNESDAY]);
  });

  it('can be limited to a range of local dates inside the horizon', () => {
    const slots = computeAvailability(input({ fromDate: '2026-12-17', toDate: '2026-12-18' }));
    expect(datesOf(slots)).toEqual(['2026-12-17', '2026-12-18']);
    expect(computeAvailability(input({ fromDate: '2027-01-30' }))).toEqual([]);
    expect(
      datesOf(computeAvailability(input({ fromDate: '2026-12-01', toDate: '2026-12-15' }))),
    ).toEqual(['2026-12-15']);
    expect(computeAvailability(input({ fromDate: '2026-12-18', toDate: '2026-12-17' }))).toEqual(
      [],
    );
  });
});

describe('computeAvailability: active schedule entries', () => {
  it('lets a booking touch an entry but not overlap it (half-open ranges)', () => {
    const slots = computeAvailability(input({ busy: [block(WEDNESDAY, '11:00', '12:00')] }));
    // 10:00-11:00 touches the block's start and 12:00-13:00 touches its end; the rest overlap it.
    expect(startsOn(slots, WEDNESDAY).slice(0, 2)).toEqual(['10:00', '12:00']);
    expect(startsOn(slots, WEDNESDAY)).not.toContain('10:30');
    expect(startsOn(slots, WEDNESDAY)).not.toContain('11:30');
  });

  it('blocks a start that begins before an entry and ends inside it', () => {
    const slots = computeAvailability(input({ busy: [block(WEDNESDAY, '14:15', '14:45')] }));
    expect(startsOn(slots, WEDNESDAY)).not.toContain('14:00');
    expect(startsOn(slots, WEDNESDAY)).not.toContain('14:30');
    expect(startsOn(slots, WEDNESDAY)).toContain('15:00');
  });

  it('blocks starts when a long entry covers the whole booking', () => {
    const slots = computeAvailability(input({ busy: [block(WEDNESDAY, '09:00', '19:00')] }));
    expect(startsOn(slots, WEDNESDAY)).toEqual([]);
    expect(startsOn(slots, '2026-12-17')).not.toEqual([]);
  });
});

describe('computeAvailability: daily cap', () => {
  const twoAppointments = [
    block(WEDNESDAY, '10:00', '11:00', 'APPOINTMENT'),
    block(WEDNESDAY, '11:00', '12:00', 'APPOINTMENT'),
  ];

  it('offers nothing on a date that has reached the cap', () => {
    const slots = computeAvailability({ ...withConfig({ dailyCap: 2 }), busy: twoAppointments });
    expect(startsOn(slots, WEDNESDAY)).toEqual([]);
    expect(startsOn(slots, '2026-12-17')).not.toEqual([]);
  });

  it('keeps offering a date that is under the cap', () => {
    const slots = computeAvailability({ ...withConfig({ dailyCap: 3 }), busy: twoAppointments });
    expect(startsOn(slots, WEDNESDAY)).not.toEqual([]);
  });

  it('does not count owner blocks toward the cap', () => {
    const busy = [
      block(WEDNESDAY, '10:00', '11:00', 'APPOINTMENT'),
      block(WEDNESDAY, '11:00', '12:00', 'BLOCK'),
    ];
    const slots = computeAvailability({ ...withConfig({ dailyCap: 2 }), busy });
    expect(startsOn(slots, WEDNESDAY)).not.toEqual([]);
  });

  it('counts an appointment on the date it starts, in local time', () => {
    // 00:30 IST on Thursday is 19:00 UTC on Wednesday: it counts toward Thursday (local), not Wednesday (UTC).
    const lateWed = {
      kind: 'APPOINTMENT',
      startMs: ist(WEDNESDAY, '23:00'),
      endMs: ist(WEDNESDAY, '23:30'),
    } as const;
    const earlyThu = {
      kind: 'APPOINTMENT',
      startMs: ist('2026-12-17', '00:30'),
      endMs: ist('2026-12-17', '01:00'),
    } as const;
    const slots = computeAvailability({
      ...withConfig({ dailyCap: 1 }),
      busy: [lateWed, earlyThu],
    });
    expect(startsOn(slots, WEDNESDAY)).toEqual([]);
    expect(startsOn(slots, '2026-12-17')).toEqual([]);
    expect(startsOn(slots, '2026-12-18')).not.toEqual([]);
  });
});

describe('computeAvailability: exceptions and validity', () => {
  const closed = (
    localDate: string,
    startMinute: number | null = null,
    endMinute: number | null = null,
  ): DateException => ({
    localDate,
    kind: 'CLOSED',
    startMinute,
    endMinute,
  });
  const extra = (localDate: string, startMinute: number, endMinute: number): DateException => ({
    localDate,
    kind: 'EXTRA_HOURS',
    startMinute,
    endMinute,
  });

  it('closes a whole date (a holiday)', () => {
    const slots = computeAvailability(input({ exceptions: [closed(WEDNESDAY)] }));
    expect(startsOn(slots, WEDNESDAY)).toEqual([]);
    expect(startsOn(slots, '2026-12-17')).not.toEqual([]);
  });

  it('closes part of a date', () => {
    const slots = computeAvailability(
      input({ exceptions: [closed(WEDNESDAY, hm(14), hm(15, 30))] }),
    );
    expect(startsOn(slots, WEDNESDAY)).toEqual([
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '15:30',
      '16:00',
      '16:30',
      '17:00',
    ]);
  });

  it('adds working time on a date that is normally closed', () => {
    const monday = '2026-12-21';
    const slots = computeAvailability(input({ exceptions: [extra(monday, hm(10), hm(12))] }));
    expect(startsOn(slots, monday)).toEqual(['10:00', '10:30', '11:00']);
  });

  it('lets a closure win over extra hours on the same date', () => {
    const monday = '2026-12-21';
    const whole = computeAvailability(
      input({ exceptions: [extra(monday, hm(10), hm(12)), closed(monday)] }),
    );
    expect(startsOn(whole, monday)).toEqual([]);
    const part = computeAvailability(
      input({
        lengthMinutes: 30,
        exceptions: [extra(monday, hm(10), hm(12)), closed(monday, hm(11), hm(11, 30))],
      }),
    );
    expect(startsOn(part, monday)).toEqual(['10:00', '10:30', '11:30']);
  });

  it('applies a weekly window only inside its inclusive validity dates', () => {
    const oneOff = [window(3, hm(10), hm(12), WEDNESDAY, WEDNESDAY)];
    const slots = computeAvailability({
      ...withConfig({ bookingHorizonDays: 14 }),
      weeklyWindows: oneOff,
    });
    expect(datesOf(slots)).toEqual([WEDNESDAY]);

    const from = [window(4, hm(10), hm(12), '2026-12-24', null)];
    const later = computeAvailability({
      ...withConfig({ bookingHorizonDays: 14 }),
      weeklyWindows: from,
    });
    // Thursdays inside the 14-day horizon (through 2026-12-29): the 24th; the 31st is beyond it.
    expect(datesOf(later)).toEqual(['2026-12-24']);
    const until = [window(4, hm(10), hm(12), null, '2026-12-17')];
    expect(
      datesOf(
        computeAvailability({ ...withConfig({ bookingHorizonDays: 14 }), weeklyWindows: until }),
      ),
    ).toEqual(['2026-12-17']);
  });
});

describe('computeAvailability: time zones with clock changes', () => {
  it('offers each start once, in order, when a local hour is skipped', () => {
    // New York, Sunday 2027-03-14: clocks jump from 02:00 to 03:00. Window 01:00 to 05:00, 30 minute grid.
    const slots = computeAvailability({
      nowMs: Date.UTC(2027, 2, 10, 12, 0),
      config: { ...CONFIG, timeZone: 'America/New_York' },
      weeklyWindows: [window(0, hm(1), hm(5))],
      exceptions: [],
      busy: [],
      lengthMinutes: 30,
    });
    expect(slots.map((slot) => new Date(slot.startMs).toISOString().slice(11, 16))).toEqual([
      '06:00',
      '06:30',
      '07:00',
      '07:30',
      '08:00',
      '08:30',
    ]);
    expect(new Set(slots.map((slot) => slot.localDate))).toEqual(new Set(['2027-03-14']));
  });
});

describe('computeAvailability: purity and input checks', () => {
  it('does not change its input and returns the same result for the same input', () => {
    const frozen = input({
      busy: [block(WEDNESDAY, '11:00', '12:00')],
      exceptions: [
        { localDate: WEDNESDAY, kind: 'CLOSED', startMinute: hm(14), endMinute: hm(15) },
      ],
    });
    for (const list of [frozen.weeklyWindows, frozen.exceptions, frozen.busy]) Object.freeze(list);
    expect(computeAvailability(frozen)).toEqual(computeAvailability(frozen));
  });

  it.each<[string, Partial<AvailabilityInput>]>([
    ['a granularity of zero', { config: { ...CONFIG, slotGranularityMinutes: 0 } }],
    ['a negative notice', { config: { ...CONFIG, minNoticeMinutes: -1 } }],
    ['a fractional horizon', { config: { ...CONFIG, bookingHorizonDays: 1.5 } }],
    [
      'a horizon beyond the limit',
      { config: { ...CONFIG, bookingHorizonDays: MAX_BOOKING_HORIZON_DAYS + 1 } },
    ],
    ['a daily cap of zero', { config: { ...CONFIG, dailyCap: 0 } }],
    ['an unknown time zone', { config: { ...CONFIG, timeZone: 'Mars/Olympus_Mons' } }],
    ['a booking length of zero', { lengthMinutes: 0 }],
    ['a fractional now', { nowMs: NOW + 0.5 }],
    ['a window that ends before it starts', { weeklyWindows: [window(1, hm(12), hm(10))] }],
    ['a window past the end of the day', { weeklyWindows: [window(1, hm(23), 1441)] }],
    [
      'a weekday of 7',
      {
        weeklyWindows: [
          { weekday: 7 as Weekday, startMinute: 0, endMinute: 60, validFrom: null, validTo: null },
        ],
      },
    ],
    [
      'a validity range that ends before it starts',
      { weeklyWindows: [window(1, 0, 60, '2026-12-10', '2026-12-01')] },
    ],
    [
      'extra hours without times',
      {
        exceptions: [
          { localDate: WEDNESDAY, kind: 'EXTRA_HOURS', startMinute: null, endMinute: null },
        ],
      },
    ],
    [
      'a closure with only one time',
      { exceptions: [{ localDate: WEDNESDAY, kind: 'CLOSED', startMinute: 60, endMinute: null }] },
    ],
    [
      'an exception on an impossible date',
      {
        exceptions: [
          { localDate: '2026-02-30', kind: 'CLOSED', startMinute: null, endMinute: null },
        ],
      },
    ],
    [
      'a busy entry that ends before it starts',
      { busy: [{ kind: 'BLOCK', startMs: NOW, endMs: NOW - 1 }] },
    ],
    ['a malformed range bound', { fromDate: '16/12/2026' }],
  ])('rejects %s', (_label, over) => {
    expect(() => computeAvailability(input(over))).toThrow(AvailabilityInputError);
  });
});
