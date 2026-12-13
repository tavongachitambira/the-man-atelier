import { describe, expect, it, vi } from 'vitest';
import { pingDatabase } from './ping';

type Client = Parameters<typeof pingDatabase>[0];

const fakeClient = (impl: () => Promise<unknown>): Client =>
  ({ $queryRaw: vi.fn(impl) }) as unknown as Client;

describe('pingDatabase', () => {
  it('returns true when the query succeeds', async () => {
    const client = fakeClient(() => Promise.resolve([{ '?column?': 1 }]));
    await expect(pingDatabase(client, { timeoutMs: 1000 })).resolves.toBe(true);
  });

  it('returns false when the query fails, without throwing', async () => {
    const client = fakeClient(() => Promise.reject(new Error('connection refused')));
    await expect(pingDatabase(client, { timeoutMs: 1000 })).resolves.toBe(false);
  });

  it('returns false when the query is slower than the time limit', async () => {
    const client = fakeClient(() => new Promise(() => undefined));
    await expect(pingDatabase(client, { timeoutMs: 20 })).resolves.toBe(false);
  });
});
