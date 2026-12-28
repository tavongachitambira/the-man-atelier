import { describe, expect, it } from 'vitest';
import type { ManagedAppointment } from '@/modules/booking';
import { formatInstant, localDateOfInstant } from '@/i18n/format';
import { toManageView } from './manage-view';

const KOLKATA = 'Asia/Kolkata';
/** 16 December 2026, 10:00 in India. */
const START = Date.UTC(2026, 11, 16, 4, 30);

const appointment: ManagedAppointment = {
  publicRef: 'ABCD-EFGH',
  status: 'REQUESTED',
  submittedAtMs: START - 24 * 3_600_000,
  replyByMs: START,
  totalDurationMinutes: 105,
  estimate: { minPaise: 250_000, maxPaise: null },
  services: [
    {
      name: 'Cut',
      priceType: 'FIXED',
      priceMinPaise: 100_000,
      priceMaxPaise: 100_000,
      durationMinutes: 60,
    },
    {
      name: 'Colour',
      priceType: 'FROM',
      priceMinPaise: 150_000,
      priceMaxPaise: null,
      durationMinutes: 45,
    },
  ],
  preferredStartsMs: [START, START + 24 * 3_600_000],
};

describe('instants in the business time zone', () => {
  it('uses the local calendar date, even when the UTC date is different', () => {
    // 20:00 UTC on the 15th is 01:30 on the 16th in India.
    expect(localDateOfInstant(Date.UTC(2026, 11, 15, 20, 0), KOLKATA)).toBe('2026-12-16');
    expect(localDateOfInstant(START, 'UTC')).toBe('2026-12-16');
  });

  it('shows the day and the clock time', () => {
    const shown = formatInstant(START, KOLKATA);
    expect(shown).toContain('Wednesday');
    expect(shown).toContain('16 December');
    expect(shown).toMatch(/10:00/);
  });
});

describe('toManageView', () => {
  it('turns the request into finished words', () => {
    const view = toManageView(appointment, KOLKATA);
    expect(view.reference).toBe('ABCD-EFGH');
    expect(view.status).toBe('Waiting for a reply');
    expect(view.replyBy).toContain('16 December');
    expect(view.times.map((t) => t.label)).toEqual(['First choice', 'Alternative 1']);
    expect(view.times[1]?.when).toContain('17 December');
    expect(view.services.map((s) => s.name)).toEqual(['Cut', 'Colour']);
    expect(view.services[0]?.duration).toBe('1 hr');
    expect(view.services[1]?.price).toMatch(/1,500/);
    expect(view.estimate).toMatch(/2,500/);
    expect(view.zone).toContain('All times are in');
  });

  it('shows a reply deadline only while the request is waiting', () => {
    expect(toManageView({ ...appointment, status: 'APPROVED' }, KOLKATA).replyBy).toBeNull();
    expect(toManageView({ ...appointment, status: 'APPROVED' }, KOLKATA).status).toBe('Confirmed');
  });

  it.each([
    ['nothing priced', { minPaise: null, maxPaise: null }],
    ['a single figure', { minPaise: 100_000, maxPaise: 100_000 }],
    ['a range', { minPaise: 100_000, maxPaise: 120_000 }],
    ['an open total', { minPaise: 100_000, maxPaise: null }],
  ])('words an estimate with %s', (_label, estimate) => {
    const view = toManageView({ ...appointment, estimate }, KOLKATA);
    expect(view.estimate.length).toBeGreaterThan(0);
  });

  it('holds no identifiers beyond the public reference', () => {
    const text = JSON.stringify(toManageView(appointment, KOLKATA));
    expect(text).not.toContain('publicRef');
    expect(text).not.toContain('Paise');
  });
});
