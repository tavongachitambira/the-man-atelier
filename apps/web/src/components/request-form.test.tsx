// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/support/axe';
import type { RequestFormFailure, SubmitAction, SubmitActionState } from '@/lib/request-form';
import type { RequestFormView } from '@/lib/request-view';
import { RequestForm } from './request-form';

afterEach(cleanup);

const view: RequestFormView = {
  serviceSlugs: ['haircut', 'colour'],
  zoneNote: 'All times are in India Standard Time.',
  rangeNote: 'Showing Wednesday 16 December to Tuesday 12 January.',
  days: [
    {
      label: 'Wednesday 16 December',
      options: [
        { value: '100', label: 'Wed 16 Dec, 10:00 am' },
        { value: '200', label: 'Wed 16 Dec, 10:30 am' },
      ],
    },
    { label: 'Thursday 17 December', options: [{ value: '300', label: 'Thu 17 Dec, 2:00 pm' }] },
  ],
  review: {
    services: ['Haircut: 45 min, ₹800', 'Colour: 1 hr 30 min, From ₹1,500'],
    duration: '2 hr 15 min',
    estimate: 'From ₹2,300',
    priceFactors: ['hair length'],
    replyWindow: 'Within 24 hours of sending',
  },
};

const PAGE_KEY = '3f2b8c1e-9d4a-4e7b-8a6c-1d2e3f4a5b6c';

const refused: RequestFormFailure = {
  code: 'VALIDATION',
  errors: [
    { field: 'start-2', message: 'Choose each time once' },
    { field: 'phone', message: 'Enter a phone number we can call or message' },
  ],
  values: {
    idempotencyKey: 'sent-with-this-key',
    starts: ['300', '300', ''],
    name: 'Asha Rao',
    email: 'asha@example.com',
    phone: '12',
  },
  attempt: 1,
  startAgain: false,
};

const accept: SubmitAction = () => Promise.resolve(null);

function show(action: SubmitAction = accept, shown: RequestFormView = view) {
  return render(
    <main>
      <h1>Request an appointment</h1>
      <RequestForm action={action} idempotencyKey={PAGE_KEY} view={shown} />
    </main>,
  );
}

const byLabel = <T extends HTMLElement = HTMLInputElement>(label: string): T =>
  screen.getByLabelText<T>(label);
const send = () => screen.getByRole('button', { name: /Send my request|Sending/ });

async function sendAndRefuse(state: SubmitActionState = refused) {
  const action = vi.fn<SubmitAction>(() => Promise.resolve(state));
  const rendered = show(action);
  fireEvent.click(send());
  await screen.findByRole('alert');
  return { action, ...rendered };
}

describe('RequestForm', () => {
  it('labels every control and posts the field names the server reads', () => {
    const { container } = show();

    expect(byLabel<HTMLSelectElement>('First choice').name).toBe('start');
    expect(byLabel<HTMLSelectElement>('Alternative 1 (optional)').name).toBe('start');
    expect(byLabel<HTMLSelectElement>('Alternative 2 (optional)').name).toBe('start');
    expect(byLabel('Your name').autocomplete).toBe('name');
    expect(byLabel('Email').type).toBe('email');
    expect(byLabel('Phone').type).toBe('tel');
    const hidden = (name: string) =>
      [...container.querySelectorAll<HTMLInputElement>(`input[type=hidden][name=${name}]`)].map(
        (input) => input.value,
      );
    expect(hidden('service')).toEqual(['haircut', 'colour']);
    expect(hidden('idempotencyKey')).toEqual([PAGE_KEY]);
    // The hint is read with its field.
    expect(byLabel('Phone').getAttribute('aria-describedby')).toBe('phone-hint');
  });

  it('shows price, time needed, reply window and the cancellation position before the send button (TC-BKG-016)', () => {
    const { container } = show();
    const review = screen.getByRole('region', { name: '4. Check and send' });

    for (const words of [
      'Haircut: 45 min, ₹800',
      'Allow about',
      '2 hr 15 min',
      'From ₹2,300',
      'hair length',
      'Within 24 hours of sending',
      'No policy has been decided yet.',
      'Nothing is booked until the stylist approves your request.',
    ]) {
      expect(review.textContent).toContain(words);
    }
    expect(review.compareDocumentPosition(send()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Honest wording: nothing here claims a booking.
    expect(container.textContent).not.toMatch(/\bbooked\b(?! until)|confirmed/i);
  });

  it('shows a refusal as a focused summary linking to each field, with the message beside the field', async () => {
    await sendAndRefuse();

    const summary = screen.getByRole('alert');
    expect(document.activeElement).toBe(summary);
    const links = within(summary).getAllByRole('link');
    expect(links.map((link) => [link.getAttribute('href'), link.textContent])).toEqual([
      ['#start-2', 'Choose each time once'],
      ['#phone', 'Enter a phone number we can call or message'],
    ]);

    const phone = byLabel('Phone');
    expect(phone.getAttribute('aria-invalid')).toBe('true');
    expect(phone.getAttribute('aria-describedby')).toBe('phone-hint phone-error');
    expect(document.getElementById('phone-error')?.textContent).toContain(
      'Error: Enter a phone number we can call or message',
    );
    expect(
      byLabel<HTMLSelectElement>('Alternative 1 (optional)').getAttribute('aria-invalid'),
    ).toBe('true');
    expect(byLabel('Your name').hasAttribute('aria-invalid')).toBe(false);
  });

  it('keeps everything typed and chosen after a refusal, and the key the form was sent with', async () => {
    const { action, container } = await sendAndRefuse();
    expect(action).toHaveBeenCalledTimes(1);

    expect(byLabel('Your name').value).toBe('Asha Rao');
    expect(byLabel('Email').value).toBe('asha@example.com');
    expect(byLabel('Phone').value).toBe('12');
    expect(byLabel<HTMLSelectElement>('First choice').value).toBe('300');
    expect(byLabel<HTMLSelectElement>('Alternative 1 (optional)').value).toBe('300');
    expect(byLabel<HTMLSelectElement>('Alternative 2 (optional)').value).toBe('');
    expect(container.querySelector<HTMLInputElement>('input[name=idempotencyKey]')?.value).toBe(
      'sent-with-this-key',
    );
  });

  it('offers a blank form when this one can no longer be sent', async () => {
    await sendAndRefuse({
      ...refused,
      code: 'UNPROCESSABLE',
      errors: [{ field: null, message: 'This request was already sent, with different details.' }],
      startAgain: true,
    });

    expect(screen.getByRole('link', { name: 'Start a new request' }).getAttribute('href')).toBe(
      '/book',
    );
  });

  it('checks a field once it is left, never an empty one, and marks it once it is put right', async () => {
    show();
    const email = byLabel('Email');
    const tick = () => email.parentElement?.querySelector('.field-ok');

    fireEvent.blur(email);
    expect(email.hasAttribute('aria-invalid')).toBe(false);
    expect(tick()).toBeNull();

    fireEvent.change(email, { target: { value: 'asha' } });
    expect(email.hasAttribute('aria-invalid')).toBe(false); // not while still typing
    fireEvent.blur(email);
    // The server's own wording, from the shared schema.
    expect(await screen.findByText('Enter a valid email address')).toBeTruthy();
    expect(email.getAttribute('aria-invalid')).toBe('true');

    fireEvent.change(email, { target: { value: 'asha@example.com' } });
    await waitFor(() => expect(email.hasAttribute('aria-invalid')).toBe(false));
    expect(screen.queryByText('Enter a valid email address')).toBeNull();
    expect(tick()?.getAttribute('aria-hidden')).toBe('true');

    // Editing takes the tick away until the field is checked again.
    fireEvent.change(email, { target: { value: 'asha@example.co' } });
    expect(tick()).toBeNull();
    fireEvent.blur(email);
    await waitFor(() => expect(tick()).not.toBeNull());
  });

  it('does not let pressing Send blur a field, so its message cannot move the button away', () => {
    show();
    const press = fireEvent.mouseDown(send());
    expect(press).toBe(false); // the default (moving focus) is prevented
  });

  it('disables Send and says Sending while the request is on its way, so it is sent once', async () => {
    let answer: (state: SubmitActionState) => void = () => undefined;
    const action = vi.fn<SubmitAction>(
      () =>
        new Promise<SubmitActionState>((resolve) => {
          answer = resolve;
        }),
    );
    show(action);

    fireEvent.click(send());
    await waitFor(() => expect(send().textContent).toBe('Sending…'));
    expect((send() as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(send());
    expect(action).toHaveBeenCalledTimes(1);

    answer(refused);
    await waitFor(() => expect((send() as HTMLButtonElement).disabled).toBe(false));
  });

  it('says so, and offers nothing to send, when no time is offered', () => {
    show(accept, { ...view, days: [] });

    expect(screen.getByText(/No times are available in these dates/)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('has no accessibility violations, before and after a refusal', async () => {
    const { container } = show();
    await expectNoAxeViolations(container);
    cleanup();

    const after = await sendAndRefuse();
    await expectNoAxeViolations(after.container);
  });
});
