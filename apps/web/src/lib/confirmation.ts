import { z } from 'zod';
import { looksLikeManageToken } from '@/modules/booking';

// What the confirmation page shows, carried from the action to /book/received in a short-lived cookie. A cookie
// keeps the manage token out of the address bar and history, and lets the page be refreshed. It holds no name,
// e-mail address or phone number. The browser can edit its own cookie, so the value is checked on the way in,
// and the page only ever renders it as text and a link to /manage.

export const CONFIRMATION_COOKIE = 'request_sent';
export const CONFIRMATION_PATH = '/book/received';
/** Long enough to read, refresh and copy the link; short, because the value holds that link. */
export const CONFIRMATION_MAX_AGE_SECONDS = 30 * 60;

const text = z.string().max(200);
const MANAGE_PREFIX = '/manage/';

const confirmationSchema = z.object({
  reference: text,
  replyBy: text,
  /** Null when a repeated submission is no longer waiting. */
  managePath: z
    .string()
    .refine(
      (path) =>
        path.startsWith(MANAGE_PREFIX) && looksLikeManageToken(path.slice(MANAGE_PREFIX.length)),
    )
    .nullable(),
  services: z.array(text).max(3),
  times: z.array(text).max(3),
  estimate: text,
  zone: text,
});

export type Confirmation = z.infer<typeof confirmationSchema>;

export const encodeConfirmation = (confirmation: Confirmation): string =>
  JSON.stringify(confirmation);

/** Null for a missing, stale-shaped or altered value: the page then says so and shows nothing of it. */
export function decodeConfirmation(value: string | undefined): Confirmation | null {
  if (value === undefined) return null;
  try {
    const parsed = confirmationSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
