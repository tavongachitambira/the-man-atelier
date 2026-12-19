import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AvailabilityResult } from '@/modules/scheduling';
import { AvailabilityResults } from './availability-results';

// Markup tests for the availability list (no browser, no database): what a visitor and a screen reader are
// told. Fixture values are made up, not business facts.

type OkResult = Extract<AvailabilityResult, { status: 'ok' }>;

const base: OkResult = {
  status: 'ok',
  timeZone: 'Asia/Kolkata',
  services: [
    { slug: 'a', name: 'Service A', durationMinutes: 60 },
    { slug: 'b', name: 'Service B', durationMinutes: 90 },
  ],
  totalDurationMinutes: 150,
  range: {
    fromDate: '2026-12-16',
    toDate: '2026-12-29',
    previousFromDate: '2026-12-15',
    nextFromDate: '2026-12-30',
  },
  days: [
    {
      localDate: '2026-12-16',
      starts: [
        { startMs: Date.UTC(2026, 11, 16, 4, 30) },
        { startMs: Date.UTC(2026, 11, 16, 9, 0) },
      ],
    },
    { localDate: '2026-12-17', starts: [{ startMs: Date.UTC(2026, 11, 17, 4, 30) }] },
  ],
};

const render = (result: OkResult) => renderToStaticMarkup(<AvailabilityResults result={result} />);

describe('AvailabilityResults', () => {
  it('says what is shown, for which services, how long, and in which time zone', () => {
    const html = render(base);
    expect(html).toContain('<h2 id="results-heading">Available to request</h2>');
    expect(html).toContain('For Service A and Service B. Allow about 2 hr 30 min in total.');
    expect(html).toContain('All times are in India Standard Time.');
    expect(html).toContain('Showing Wednesday 16 December to Tuesday 29 December.');
  });

  it('is honest that a request is not a booking, and makes no scarcity claims (BR-BKG-013)', () => {
    const html = render(base);
    expect(html).toContain('nothing is confirmed until the stylist approves it');
    expect(html).not.toMatch(
      /only \d+ (left|remaining)|hurry|last chance|almost gone|selling fast/i,
    );
  });

  it('groups times under a heading per date, as machine-readable time elements', () => {
    const html = render(base);
    expect(html).toContain('<h3 id="day-2026-12-16">Wednesday 16 December</h3>');
    expect(html).toContain('<h3 id="day-2026-12-17">Thursday 17 December</h3>');
    expect(html).toContain('<time dateTime="2026-12-16T04:30:00.000Z">10:00 am</time>');
    expect(html).toContain('<time dateTime="2026-12-16T09:00:00.000Z">2:30 pm</time>');
    expect(html.indexOf('Wednesday 16 December</h3>')).toBeLessThan(
      html.indexOf('Thursday 17 December</h3>'),
    );
  });

  it('links to earlier and later dates, keeping the chosen services', () => {
    const html = render(base);
    expect(html).toContain(
      'href="/book?service=a&amp;service=b&amp;from=2026-12-15#results">Earlier dates</a>',
    );
    expect(html).toContain(
      'href="/book?service=a&amp;service=b&amp;from=2026-12-30#results">Later dates</a>',
    );
  });

  it('shows only the links that lead somewhere', () => {
    const none = render({
      ...base,
      range: { ...base.range, previousFromDate: null, nextFromDate: null },
    });
    expect(none).not.toContain('<nav');
    const onlyNext = render({ ...base, range: { ...base.range, previousFromDate: null } });
    expect(onlyNext).not.toContain('Earlier dates');
    expect(onlyNext).toContain('Later dates');
  });

  it('says so, and offers later dates, when nothing is available in the period', () => {
    const html = render({ ...base, days: [] });
    expect(html).toContain('No times are available in this period. Try later dates.');
    expect(html).not.toContain('<time');
    expect(html).toContain('Later dates');
  });

  it('shows a single date once when the range is one day', () => {
    const html = render({ ...base, range: { ...base.range, toDate: '2026-12-16' } });
    expect(html).toContain('Showing Wednesday 16 December.');
  });
});
