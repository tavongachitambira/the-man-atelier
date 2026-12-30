import { describe, expect, it } from 'vitest';
import type { CatalogueService } from '@/modules/catalog-services';
import { toRequestFormView } from './request-view';

const haircut: CatalogueService = {
  id: '1',
  slug: 'haircut',
  name: 'Haircut',
  durationMinutes: 45,
  priceType: 'FIXED',
  priceMinPaise: 80_000,
  priceMaxPaise: 80_000,
  priceFactors: ['hair length'],
} as unknown as CatalogueService;
const colour: CatalogueService = {
  id: '2',
  slug: 'colour',
  name: 'Colour',
  durationMinutes: 90,
  priceType: 'FROM',
  priceMinPaise: 150_000,
  priceMaxPaise: null,
  priceFactors: ['hair length', 'hair density'],
} as unknown as CatalogueService;

describe('toRequestFormView', () => {
  const view = toRequestFormView(
    {
      status: 'ok',
      timeZone: 'Asia/Kolkata',
      range: { fromDate: '2026-12-16', toDate: '2026-12-29' },
      totalDurationMinutes: 135,
      services: [],
      days: [
        { localDate: '2026-12-16', starts: [{ startMs: Date.parse('2026-12-16T04:30:00Z') }] },
      ],
    } as unknown as Parameters<typeof toRequestFormView>[0],
    [haircut, colour],
    24,
  );

  it('words the dates, zone and times on the server', () => {
    expect(view.zoneNote).toBe('All times are in India Standard Time.');
    expect(view.rangeNote).toContain('Showing Wednesday 16 December to Tuesday 29 December.');
    expect(view.days).toEqual([
      {
        label: 'Wednesday 16 December',
        options: [
          { value: String(Date.parse('2026-12-16T04:30:00Z')), label: 'Wed 16 Dec, 10:00 am' },
        ],
      },
    ]);
    expect(view.serviceSlugs).toEqual(['haircut', 'colour']);
  });

  it('puts duration, estimate, price factors and the reply window before the send button', () => {
    expect(view.review.services).toEqual([
      'Haircut: 45 min, ₹800',
      'Colour: 1 hr 30 min, From ₹1,500',
    ]);
    expect(view.review.duration).toBe('2 hr 15 min');
    expect(view.review.estimate).toBe('From ₹2,300');
    expect(view.review.priceFactors).toEqual(['hair length', 'hair density']);
    expect(view.review.replyWindow).toBe('Within 24 hours of sending');
  });
});
