'use client';

import { messages } from '@/i18n/messages';

// Route error boundary. Shows only the framework's opaque digest as a reference; never the error text,
// which can contain internals or personal data (backend-architecture.md §4).
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main">
      <h1>{messages.error.heading}</h1>
      <p>{messages.error.body}</p>
      {error.digest ? (
        <p>
          {messages.error.reference}: <code>{error.digest}</code>
        </p>
      ) : null}
      <button type="button" onClick={reset}>
        {messages.error.retry}
      </button>
    </main>
  );
}
