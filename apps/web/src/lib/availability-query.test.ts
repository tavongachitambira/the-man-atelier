import { describe, expect, it } from 'vitest';
import { bookHref, parseAvailabilityQuery } from './availability-query';

describe('parseAvailabilityQuery', () => {
  it('is empty when nothing was submitted', () => {
    expect(parseAvailabilityQuery({})).toEqual({ kind: 'empty' });
  });

  it('asks for a service when the form was submitted without one', () => {
    expect(parseAvailabilityQuery({ from: '' })).toEqual({ kind: 'invalid', reason: 'none' });
    expect(parseAvailabilityQuery({ from: '2026-12-20' })).toEqual({
      kind: 'invalid',
      reason: 'none',
    });
    expect(parseAvailabilityQuery({ service: '' })).toEqual({ kind: 'invalid', reason: 'none' });
  });

  it('accepts one service, or several as a repeated parameter, once each', () => {
    expect(parseAvailabilityQuery({ service: 'a' })).toEqual({
      kind: 'valid',
      services: ['a'],
      from: undefined,
    });
    expect(parseAvailabilityQuery({ service: ['a', 'b-2', 'a'], from: '' })).toEqual({
      kind: 'valid',
      services: ['a', 'b-2'],
      from: undefined,
    });
  });

  it('accepts a real start date and uses the first when repeated', () => {
    expect(parseAvailabilityQuery({ service: 'a', from: '2026-12-20' })).toMatchObject({
      from: '2026-12-20',
    });
    expect(
      parseAvailabilityQuery({ service: 'a', from: ['2026-12-21', '2026-12-22'] }),
    ).toMatchObject({
      from: '2026-12-21',
    });
  });

  it('refuses more than three services', () => {
    expect(parseAvailabilityQuery({ service: ['a', 'b', 'c', 'd'] })).toEqual({
      kind: 'invalid',
      reason: 'too-many',
    });
  });

  it('refuses malformed services and dates, without throwing', () => {
    expect(parseAvailabilityQuery({ service: ['ok', 'Not A Slug'] })).toEqual({
      kind: 'invalid',
      reason: 'bad-service',
    });
    expect(parseAvailabilityQuery({ service: "x'; DROP TABLE service;--" })).toEqual({
      kind: 'invalid',
      reason: 'bad-service',
    });
    for (const from of ['2026-02-30', '2026-13-01', '16/12/2026', 'tomorrow']) {
      expect(parseAvailabilityQuery({ service: 'a', from })).toEqual({
        kind: 'invalid',
        reason: 'bad-date',
      });
    }
  });
});

describe('bookHref', () => {
  it('builds an address that lands on the request form', () => {
    expect(bookHref(['a'])).toBe('/book?service=a#request');
    expect(bookHref(['a', 'b'], '2026-12-22')).toBe(
      '/book?service=a&service=b&from=2026-12-22#request',
    );
    expect(bookHref(['a'], null)).toBe('/book?service=a#request');
  });

  it('round-trips through the parser', () => {
    const href = bookHref(['dev-default-service-1', 'x2'], '2027-01-05');
    const params = new URL(href, 'http://localhost').searchParams;
    expect(
      parseAvailabilityQuery({
        service: params.getAll('service'),
        from: params.get('from') ?? undefined,
      }),
    ).toEqual({ kind: 'valid', services: ['dev-default-service-1', 'x2'], from: '2027-01-05' });
  });
});
