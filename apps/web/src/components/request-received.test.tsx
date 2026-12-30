// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/support/axe';
import { RequestReceived } from './request-received';

afterEach(cleanup);

const confirmation = {
  reference: '7KQ2-9XAB',
  replyBy: 'Thursday 17 December, 9:00 am',
  managePath: `/manage/${'A'.repeat(43)}`,
  services: ['Haircut'],
  times: ['Wed 16 Dec, 10:00 am', 'Thu 17 Dec, 2:00 pm'],
  estimate: '₹800',
  zone: 'All times are in India Standard Time.',
};

describe('RequestReceived', () => {
  it('says what happens next and by when, and links to the request (PG-08)', async () => {
    const { container } = render(
      <main>
        <RequestReceived confirmation={confirmation} />
      </main>,
    );

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Request sent');
    expect(container.textContent).toContain('Thank you. Your request has been received.');
    expect(container.textContent).toContain('7KQ2-9XAB');
    expect(container.textContent).toContain(
      'The stylist replies by Thursday 17 December, 9:00 am. Nothing is booked until then.',
    );
    expect(screen.getByRole('link', { name: 'See your request' }).getAttribute('href')).toBe(
      confirmation.managePath,
    );
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      ...confirmation.times,
      'Haircut',
    ]);
    expect(container.textContent).not.toMatch(/confirmed|booking is/i);
    await expectNoAxeViolations(container);
  });

  it('shows no link when a repeated submission is no longer waiting', () => {
    render(<RequestReceived confirmation={{ ...confirmation, managePath: null }} />);
    expect(screen.queryByRole('link', { name: 'See your request' })).toBeNull();
  });

  it('explains itself and points to the e-mail when there is nothing to show', async () => {
    const { container } = render(
      <main>
        <RequestReceived confirmation={null} />
      </main>,
    );

    expect(container.textContent).toContain('open the link in your email');
    expect(screen.getByRole('link', { name: 'Request an appointment' }).getAttribute('href')).toBe(
      '/book',
    );
    await expectNoAxeViolations(container);
  });
});
