import { describe, expect, it } from 'vitest';
import { decodeConfirmation, encodeConfirmation, type Confirmation } from './confirmation';

const confirmation: Confirmation = {
  reference: '7KQ2-9XAB',
  replyBy: 'Thursday 17 December, 9:00 am',
  managePath: `/manage/${'A'.repeat(43)}`,
  services: ['Haircut'],
  times: ['Wed 16 Dec, 10:00 am'],
  estimate: '₹800',
  zone: 'All times are in India Standard Time.',
};

describe('the confirmation cookie', () => {
  it('round-trips what the page shows', () => {
    expect(decodeConfirmation(encodeConfirmation(confirmation))).toEqual(confirmation);
    expect(decodeConfirmation(encodeConfirmation({ ...confirmation, managePath: null }))).toEqual({
      ...confirmation,
      managePath: null,
    });
  });

  it.each([
    ['nothing', undefined],
    ['text that is not JSON', 'hello'],
    ['another shape', JSON.stringify({ reference: 'x' })],
    [
      'a link elsewhere',
      JSON.stringify({ ...confirmation, managePath: 'https://evil.example/manage/x' }),
    ],
    ['a malformed token', JSON.stringify({ ...confirmation, managePath: '/manage/../admin' })],
    ['too many services', JSON.stringify({ ...confirmation, services: ['a', 'b', 'c', 'd'] })],
  ])('shows nothing for %s', (_case, value) => {
    expect(decodeConfirmation(value)).toBeNull();
  });
});
