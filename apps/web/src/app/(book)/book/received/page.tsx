import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { RequestReceived } from '@/components/request-received';
import { messages } from '@/i18n/messages';
import { CONFIRMATION_COOKIE, decodeConfirmation } from '@/lib/confirmation';

export const metadata: Metadata = { title: messages.received.heading };

/**
 * Where a sent request lands: its own address, safe to refresh (PG-08). It reads only the short-lived cookie
 * the submission set and looks nothing up, so showing it does not count as the guest opening their link.
 * Headers for this path (no-store, noindex, no-referrer) are set in next.config.ts.
 */
export default async function ReceivedPage() {
  const confirmation = decodeConfirmation((await cookies()).get(CONFIRMATION_COOKIE)?.value);
  return <RequestReceived confirmation={confirmation} />;
}
