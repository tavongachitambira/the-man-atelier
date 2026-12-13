import { beforeEach, describe, expect, it, vi } from 'vitest';

const queryRaw = vi.fn();
vi.mock('./database', () => ({ getDatabase: () => ({ $queryRaw: queryRaw }) }));

const { checkReadiness } = await import('./readiness');

describe('checkReadiness', () => {
  beforeEach(() => {
    queryRaw.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('is ready when the database answers', async () => {
    queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    await expect(checkReadiness()).resolves.toEqual({
      ok: true,
      body: { status: 'ok', checks: { database: 'ok' } },
    });
  });

  it('is unavailable when the database fails, and logs the event without the error text', async () => {
    queryRaw.mockRejectedValue(new Error('password authentication failed for user "atelier"'));

    await expect(checkReadiness()).resolves.toEqual({
      ok: false,
      body: { status: 'unavailable', checks: { database: 'failed' } },
    });
    const logged = String(vi.mocked(console.error).mock.calls[0]?.[0]);
    expect(logged).toContain('readiness.database_unavailable');
    expect(logged).not.toContain('password');
  });
});
