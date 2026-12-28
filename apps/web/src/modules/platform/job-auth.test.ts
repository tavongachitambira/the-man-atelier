import { describe, expect, it } from 'vitest';
import { isAuthorisedJobCall } from './job-auth';

const SECRET = 'a-secret-that-is-at-least-32-characters-long';

describe('isAuthorisedJobCall', () => {
  it('accepts the bearer secret', () => {
    expect(isAuthorisedJobCall(`Bearer ${SECRET}`, SECRET)).toBe(true);
  });

  it.each([
    ['no header', null],
    ['an empty header', ''],
    ['the secret without "Bearer"', SECRET],
    ['another scheme', `Basic ${SECRET}`],
    ['a wrong secret', `Bearer ${SECRET}x`],
    ['a shorter secret', `Bearer ${SECRET.slice(0, -1)}`],
    ['extra space', `Bearer  ${SECRET}`],
  ])('refuses %s', (_label, header) => {
    expect(isAuthorisedJobCall(header, SECRET)).toBe(false);
  });
});
