import type { PrismaClient } from './generated/prisma/client';

/**
 * Readiness probe: can we run a trivial query within the time limit?
 * Resolves true or false; never throws and never leaks the driver's error text.
 */
export async function pingDatabase(
  client: Pick<PrismaClient, '$queryRaw'>,
  { timeoutMs }: { timeoutMs: number },
): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('database ping timed out')), timeoutMs);
  });
  try {
    await Promise.race([client.$queryRaw`SELECT 1`, timeout]);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
