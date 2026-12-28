import type { EmailTransport } from '../application/email';

/**
 * Local development only: hands a message to Mailpit's HTTP send API (the mailpit service in
 * docker-compose.yml), which captures it instead of delivering it. A production adapter arrives when the
 * provider is chosen (ADR-0010). Errors carry the status code only, never an address or the message.
 */
export function createMailpitTransport(options: {
  readonly url: string;
  readonly from: string;
  readonly fetchImpl?: typeof fetch;
}): EmailTransport {
  const { url, from, fetchImpl = fetch } = options;
  return {
    async send(message) {
      const response = await fetchImpl(new URL('/api/v1/send', url), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          From: { Email: from },
          To: [{ Email: message.to }],
          Subject: message.subject,
          Text: message.text,
          HTML: message.html,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`The mail server answered ${response.status}`);
    },
  };
}
