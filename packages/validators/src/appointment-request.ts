import { z } from 'zod';
import { serviceSlugSchema } from './availability';
import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH, PHONE_MAX_LENGTH } from './limits';

// What a guest sends when asking for an appointment (FR-BKG-001, FR-BKG-004, SEC-006). Shared by the form and
// by the server code behind it, so both apply the same rules. Output is normalised: the name is trimmed, the
// e-mail address is lower-cased, the phone number is E.164 (NFR-I18N-001), the start times are epoch
// milliseconds. Unknown fields are stripped.

/** BR-BKG-011: one to three services per request. */
export const MAX_REQUEST_SERVICES = 3;
/** FR-BKG-001: one preferred time and up to two alternates. */
export const MAX_PREFERRED_STARTS = 3;

/** The browser makes one key per rendered form (a UUID is 36 characters); a retry carries the same key. */
const IDEMPOTENCY_KEY = /^[A-Za-z0-9_-]{16,128}$/;
/** Loose on purpose (one @, a dot in the domain, no spaces): the confirmation e-mail is the real test. */
const EMAIL = /^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/;
const E164 = /^\+[1-9]\d{6,14}$/;
/** The largest instant a JavaScript Date can hold. */
const MAX_INSTANT_MS = 8_640_000_000_000_000;

/**
 * Turns what a person typed or pasted into an E.164 number, or null if it cannot be a phone number.
 * Spaces, hyphens, dots and brackets are ignored. India is assumed when there is no country code
 * (ui-ux-guidelines.md: normalise to E.164 (+91), never block valid input with a rigid mask): a ten-digit
 * number, the same with a leading trunk zero, or "91" followed by ten digits. Anything international must
 * start with "+" or "00".
 */
export function normalisePhone(raw: string): string | null {
  const compact = raw.trim().replace(/[\s().-]/g, '');
  let international: string;
  if (compact.startsWith('+')) international = compact;
  else if (compact.startsWith('00')) international = `+${compact.slice(2)}`;
  else if (/^[1-9]\d{9}$/.test(compact)) international = `+91${compact}`;
  else if (/^0[1-9]\d{9}$/.test(compact)) international = `+91${compact.slice(1)}`;
  else if (/^91[1-9]\d{9}$/.test(compact)) international = `+${compact}`;
  else return null;
  return E164.test(international) ? international : null;
}

const phoneSchema = z
  .string()
  .max(PHONE_MAX_LENGTH, 'Enter a phone number we can call or message')
  .transform((value, ctx) => {
    const phone = normalisePhone(value);
    if (phone === null) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Enter a phone number we can call or message, for example 98765 43210 or +44 20 7183 8750',
      });
      return z.NEVER;
    }
    return phone;
  });

/** An instant as epoch milliseconds, sent as a number or as a string of digits (a form field). */
const instantSchema = z
  .union([
    z.number(),
    z
      .string()
      .regex(/^\d{1,16}$/, 'Not a start time')
      .transform(Number),
  ])
  .pipe(
    z
      .number()
      .int('Not a start time')
      .positive('Not a start time')
      .max(MAX_INSTANT_MS, 'Not a start time'),
  );

const distinct = (values: readonly unknown[]): boolean => new Set(values).size === values.length;

export const appointmentRequestSchema = z.object({
  idempotencyKey: z.string().regex(IDEMPOTENCY_KEY, 'Reload the page and try again'),
  serviceSlugs: z
    .array(serviceSlugSchema)
    .min(1, 'Choose at least one service')
    .max(MAX_REQUEST_SERVICES, `Choose at most ${MAX_REQUEST_SERVICES} services`)
    .refine(distinct, 'Choose each service once'),
  /** The first is the preferred time; the rest are alternates, in order of preference. */
  preferredStarts: z
    .array(instantSchema)
    .min(1, 'Choose a time')
    .max(MAX_PREFERRED_STARTS, `Choose at most ${MAX_PREFERRED_STARTS} times`)
    .refine(distinct, 'Choose each time once'),
  name: z.string().trim().min(1, 'Enter your name').max(NAME_MAX_LENGTH, 'That name is too long'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(EMAIL_MAX_LENGTH, 'That email address is too long')
    .regex(EMAIL, 'Enter a valid email address'),
  phone: phoneSchema,
});

export type AppointmentRequest = z.output<typeof appointmentRequestSchema>;
export type AppointmentRequestInput = z.input<typeof appointmentRequestSchema>;
