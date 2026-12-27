import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ManageView } from '@/lib/manage-view';
import { OpenRequest, RequestDetails } from './open-request';

const view: ManageView = {
  reference: 'ABCD-EFGH',
  status: 'Waiting for a reply',
  sent: 'Tuesday 15 December, 10:00 am',
  replyBy: 'Wednesday 16 December, 10:00 am',
  times: [{ label: 'First choice', when: 'Wednesday 16 December, 10:00 am' }],
  services: [{ name: 'Cut', duration: '1 hr', price: '₹1,000' }],
  estimate: '₹1,000',
  zone: 'All times are in India Standard Time.',
};

describe('the manage page before the button is pressed (SEC-004)', () => {
  const token = 'T'.repeat(43);
  const html = renderToStaticMarkup(<OpenRequest token={token} />);

  it('is a form that posts the token and shows nothing about any request', () => {
    expect(html).toContain('<form');
    expect(html).toContain(`name="token" value="${token}"`);
    expect(html).toContain('<button type="submit">Show my request</button>');
    expect(html).not.toContain(view.reference);
    expect(html).not.toContain('Status');
  });
});

describe('the request, once shown', () => {
  const html = renderToStaticMarkup(<RequestDetails view={view} />);

  it('is a labelled section whose heading can take focus', () => {
    expect(html).toContain('<section aria-labelledby="request-heading">');
    expect(html).toContain('<h2 id="request-heading" tabindex="-1">');
    expect(html).toContain('ABCD-EFGH');
  });

  it('lists the status, reply deadline, times, services and estimate', () => {
    for (const text of [
      'Waiting for a reply',
      'The stylist replies by',
      'First choice',
      'Cut, 1 hr, ₹1,000',
      'Estimated price',
      'India Standard Time',
    ]) {
      expect(html.replace(/<!-- -->/g, '')).toContain(text);
    }
  });

  it('leaves the reply deadline out once the request is decided', () => {
    const decided = renderToStaticMarkup(
      <RequestDetails view={{ ...view, status: 'Confirmed', replyBy: null }} />,
    );
    expect(decided).not.toContain('The stylist replies by');
  });
});
