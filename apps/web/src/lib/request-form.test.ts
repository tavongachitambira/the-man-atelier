import { describe, expect, it } from 'vitest';
import {
  chosenPositions,
  nearestStarts,
  validationErrors,
  type RequestFormValues,
} from './request-form';

const values = (starts: [string, string, string]): RequestFormValues => ({
  idempotencyKey: 'key',
  starts,
  name: '',
  email: '',
  phone: '',
});

describe('validationErrors', () => {
  it('puts each issue beside its control, in the order of the page', () => {
    const errors = validationErrors(
      [
        { field: 'phone', message: 'phone?' },
        { field: 'name', message: 'name?' },
        { field: 'serviceSlugs', message: 'services?' },
        { field: 'preferredStarts', message: 'Choose a time' },
      ],
      values(['', '', '']),
    );
    expect(errors).toEqual([
      { field: 'services', message: 'services?' },
      { field: 'start-1', message: 'Choose a time' },
      { field: 'name', message: 'name?' },
      { field: 'phone', message: 'phone?' },
    ]);
  });

  it('puts a repeated time beside the repeat, not the first choice', () => {
    const errors = validationErrors(
      [{ field: 'preferredStarts', message: 'Choose each time once' }],
      values(['5', '6', '5']),
    );
    expect(errors).toEqual([{ field: 'start-3', message: 'Choose each time once' }]);
  });

  it('keeps issues about no control as form-level, after the fields', () => {
    const errors = validationErrors(
      [
        { field: 'idempotencyKey', message: 'Reload' },
        { field: 'email', message: 'email?' },
      ],
      values(['1', '', '']),
    );
    expect(errors.map((error) => error.field)).toEqual(['email', null]);
  });
});

describe('chosenPositions', () => {
  it('maps the chosen times back to the selects they came from', () => {
    expect(chosenPositions(['1', '', '3'])).toEqual([0, 2]);
    expect(chosenPositions(['', '', ''])).toEqual([]);
  });
});

describe('nearestStarts', () => {
  const offered = [10, 20, 30, 40, 50, 60];

  it('gives the closest offered times in clock order, leaving out the taken and already chosen ones', () => {
    expect(nearestStarts(offered, 35, [])).toEqual([20, 30, 40]);
    expect(nearestStarts(offered, 30, [40])).toEqual([10, 20, 50]);
  });

  it('copes with fewer offered times than asked for', () => {
    expect(nearestStarts([10], 30, [])).toEqual([10]);
    expect(nearestStarts([], 30, [])).toEqual([]);
  });
});
