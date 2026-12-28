import { describe, expect, it } from 'vitest';
import { createMailpitTransport } from './mailpit-transport';

const message = {
  to: 'guest@example.test',
  subject: 'Subject',
  text: 'Plain',
  html: '<p>Rich</p>',
};

function stub(status: number) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = ((url: URL, init: RequestInit) => {
    calls.push({ url: url.toString(), init });
    return Promise.resolve(new Response('{}', { status }));
  }) as typeof fetch;
  return { calls, fetchImpl };
}

describe('createMailpitTransport', () => {
  it('posts the message to the send API with both bodies', async () => {
    const { calls, fetchImpl } = stub(200);
    await createMailpitTransport({
      url: 'http://127.0.0.1:8025',
      from: 'from@example.test',
      fetchImpl,
    }).send(message);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe('http://127.0.0.1:8025/api/v1/send');
    expect(calls[0]?.init.method).toBe('POST');
    expect(JSON.parse(calls[0]?.init.body as string)).toEqual({
      From: { Email: 'from@example.test' },
      To: [{ Email: 'guest@example.test' }],
      Subject: 'Subject',
      Text: 'Plain',
      HTML: '<p>Rich</p>',
    });
    expect(calls[0]?.init.signal).toBeInstanceOf(AbortSignal);
  });

  it('fails on a refusal without repeating the address or the message', async () => {
    const { fetchImpl } = stub(500);
    const send = createMailpitTransport({
      url: 'http://127.0.0.1:8025',
      from: 'from@example.test',
      fetchImpl,
    }).send(message);
    await expect(send).rejects.toThrow('The mail server answered 500');
    await expect(send).rejects.not.toThrow(/guest@|Plain/);
  });
});
