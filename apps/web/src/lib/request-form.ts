import type { FieldIssue, GuestFailure } from '@/modules/booking';

// The request form's state: what the Server Action gives back when it cannot send a request, and how the
// server's field issues become messages beside fields. Pure, and imported by the client component, so it
// imports types only from server modules.

/** The ids of the controls an error can point at, in the order they appear on the page. */
export const REQUEST_FIELDS = [
  'services',
  'start-1',
  'start-2',
  'start-3',
  'name',
  'email',
  'phone',
] as const;
export type RequestFieldId = (typeof REQUEST_FIELDS)[number];

export interface FormError {
  /** Null for a problem with the request as a whole. */
  readonly field: RequestFieldId | null;
  readonly message: string;
}

export interface RequestFormValues {
  readonly idempotencyKey: string;
  /** The three time choices as posted, in order of preference; "" where none was chosen. */
  readonly starts: readonly [string, string, string];
  readonly name: string;
  readonly email: string;
  readonly phone: string;
}

export interface RequestFormFailure {
  readonly code: GuestFailure['code'] | 'UNEXPECTED';
  readonly errors: readonly FormError[];
  readonly values: RequestFormValues;
  /** Counts refusals, so the form can tell a new answer from the one it is showing. */
  readonly attempt: number;
  /** This form's key is used up: offer a blank form. */
  readonly startAgain: boolean;
}

/** Null until the form has been refused once. A success never returns: the action redirects. */
export type SubmitActionState = RequestFormFailure | null;

export type SubmitAction = (
  previous: SubmitActionState,
  formData: FormData,
) => Promise<SubmitActionState>;

const TIME_FIELDS = ['start-1', 'start-2', 'start-3'] as const;

export const timeField = (position: number): RequestFieldId => TIME_FIELDS[position] ?? 'start-1';

/** Where each submitted time sits on the page: the schema and the use case see the chosen ones only. */
export const chosenPositions = (starts: readonly string[]): number[] =>
  starts.flatMap((value, position) => (value === '' ? [] : [position]));

const pageOrder = (error: FormError): number =>
  error.field === null ? REQUEST_FIELDS.length : REQUEST_FIELDS.indexOf(error.field);

export const inPageOrder = (errors: readonly FormError[]): FormError[] =>
  [...errors].sort((a, b) => pageOrder(a) - pageOrder(b));

const DIRECT: Readonly<Record<string, RequestFieldId>> = {
  serviceSlugs: 'services',
  name: 'name',
  email: 'email',
  phone: 'phone',
};

/** The shared schema's issues (and the use case's) as errors beside the controls they are about. */
export function validationErrors(
  issues: readonly FieldIssue[],
  values: RequestFormValues,
): FormError[] {
  return inPageOrder(
    issues.flatMap(({ field, message }): FormError[] => {
      if (field !== 'preferredStarts') return [{ field: DIRECT[field] ?? null, message }];
      // "The same time twice" belongs beside the repeat; anything else beside the first choice.
      const repeats = chosenPositions(values.starts).filter(
        (position) => values.starts.indexOf(values.starts[position] ?? '') < position,
      );
      return (repeats.length > 0 ? repeats : [0]).map((position) => ({
        field: timeField(position),
        message,
      }));
    }),
  );
}

/** The offered starts closest to a time that has gone, in clock order. */
export function nearestStarts(
  offered: readonly number[],
  target: number,
  exclude: readonly number[],
  count = 3,
): number[] {
  return offered
    .filter((start) => start !== target && !exclude.includes(start))
    .sort((a, b) => Math.abs(a - target) - Math.abs(b - target) || a - b)
    .slice(0, count)
    .sort((a, b) => a - b);
}
