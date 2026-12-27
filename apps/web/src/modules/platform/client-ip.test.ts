import { describe, expect, it } from 'vitest';
import { clientIpFrom } from './client-ip';

const from = (headers: Record<string, string>) => clientIpFrom(new Headers(headers));

describe('clientIpFrom', () => {
  it.each([
    ['the only forwarded address', { 'x-forwarded-for': '203.0.113.7' }, '203.0.113.7'],
    [
      'the last one in a chain, which the nearest proxy wrote',
      { 'x-forwarded-for': '1.2.3.4, 203.0.113.7' },
      '203.0.113.7',
    ],
    ['an IPv6 address', { 'x-forwarded-for': '2001:db8::1' }, '2001:db8::1'],
    ['x-real-ip when nothing is forwarded', { 'x-real-ip': '198.51.100.2' }, '198.51.100.2'],
    [
      'forwarded over real',
      { 'x-forwarded-for': '203.0.113.7', 'x-real-ip': '198.51.100.2' },
      '203.0.113.7',
    ],
    [
      'real-ip when the forwarded value is empty',
      { 'x-forwarded-for': ' ', 'x-real-ip': '198.51.100.2' },
      '198.51.100.2',
    ],
  ])('uses %s', (_label, headers, expected) => {
    expect(from(headers as Record<string, string>)).toBe(expected);
  });

  it('is "unknown" without either header', () => {
    expect(from({})).toBe('unknown');
  });

  it('never returns more than 64 characters, whatever a header holds', () => {
    expect(from({ 'x-forwarded-for': 'a'.repeat(500) })).toHaveLength(64);
  });
});
