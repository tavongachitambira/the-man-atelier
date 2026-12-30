import type { Metadata } from 'next';
import { messages } from '@/i18n/messages';
import { OpenRequest } from './open-request';

export const metadata: Metadata = { title: messages.manage.heading };

/**
 * The page behind a manage link. It is the same for every token and reads nothing: mail scanners prefetch
 * links, so only the button's POST looks the request up (SEC-004). Headers for /manage (strict-origin
 * referrer, noindex, no-store) are set in next.config.ts.
 */
export default async function ManagePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <>
      <h1>{messages.manage.heading}</h1>
      <OpenRequest token={token} />
    </>
  );
}
