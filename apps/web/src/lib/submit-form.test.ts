import { appointmentRequestSchema } from '@repo/validators';
import { describe, expect, it } from 'vitest';
import { requestFormValues, submitInputFromFormData } from './submit-form';

function form(entries: readonly (readonly [string, string])[]): FormData {
  const data = new FormData();
  for (const [name, value] of entries) data.append(name, value);
  return data;
}

const complete = [
  ['idempotencyKey', '3f2b8c1e-9d4a-4e7b-8a6c-1d2e3f4a5b6c'],
  ['service', 'haircut'],
  ['service', 'colour'],
  ['start', '1800000000000'],
  ['start', ''],
  ['start', '1800000900000'],
  ['name', 'Asha Rao'],
  ['email', 'asha@example.com'],
  ['phone', '98765 43210'],
] as const;

describe('submitInputFromFormData', () => {
  it('collects the repeated fields in order and drops empty time selects, ready for the shared schema', () => {
    const parsed = appointmentRequestSchema.parse(submitInputFromFormData(form(complete)));
    expect(parsed.serviceSlugs).toEqual(['haircut', 'colour']);
    expect(parsed.preferredStarts).toEqual([1_800_000_000_000, 1_800_000_900_000]);
    expect(parsed.phone).toBe('+919876543210');
  });

  it('gives an empty form to the schema as empty, so each field is named as missing', () => {
    const result = appointmentRequestSchema.safeParse(submitInputFromFormData(new FormData()));
    expect(result.success).toBe(false);
    const fields = new Set(result.error?.issues.map((issue) => String(issue.path[0])));
    for (const field of [
      'idempotencyKey',
      'serviceSlugs',
      'preferredStarts',
      'name',
      'email',
      'phone',
    ]) {
      expect(fields).toContain(field);
    }
  });

  it('refuses a file where text is expected', () => {
    const data = form(complete);
    data.set('name', new File(['x'], 'x.txt'));
    expect(appointmentRequestSchema.safeParse(submitInputFromFormData(data)).success).toBe(false);
  });
});

describe('an alternative without a first choice', () => {
  it('is not promoted: the schema asks for a time', () => {
    const data = form(complete);
    data.delete('start');
    data.append('start', '');
    data.append('start', '1800000900000');
    const result = appointmentRequestSchema.safeParse(submitInputFromFormData(data));
    expect(result.error?.issues.map((issue) => [issue.path[0], issue.message])).toEqual([
      ['preferredStarts', 'Choose a time'],
    ]);
  });
});

describe('requestFormValues', () => {
  it('gives back exactly what was typed and chosen, with three time choices', () => {
    expect(requestFormValues(form(complete))).toEqual({
      idempotencyKey: '3f2b8c1e-9d4a-4e7b-8a6c-1d2e3f4a5b6c',
      starts: ['1800000000000', '', '1800000900000'],
      name: 'Asha Rao',
      email: 'asha@example.com',
      phone: '98765 43210',
    });
  });

  it('gives empty strings for missing fields and files, and cuts very long values short', () => {
    const data = new FormData();
    data.set('name', new File(['x'], 'x.txt'));
    data.set('email', 'a'.repeat(10_000));
    const values = requestFormValues(data);
    expect(values.starts).toEqual(['', '', '']);
    expect(values.name).toBe('');
    expect(values.phone).toBe('');
    expect(values.email).toHaveLength(300);
  });
});
