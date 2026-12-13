import type { PrismaClient } from '../../src';

/** 2027-01-11 09:00 UTC plus `minutes`. A fixed clock keeps the tests deterministic. */
export const at = (minutes: number): Date =>
  new Date(Date.UTC(2027, 0, 11, 9, 0) + minutes * 60_000);

/**
 * Fires `size` inserts at once for one staff member. Entry i covers [i, i + 60) minutes, so every pair
 * overlaps. With the exclusion constraint exactly one can win; without it all of them do.
 */
export async function runOverlappingBurst(prisma: PrismaClient, staffId: string, size: number) {
  const settled = await Promise.allSettled(
    Array.from({ length: size }, (_unused, index) =>
      prisma.scheduleEntry.create({
        data: {
          staffId,
          kind: 'BLOCK',
          startAt: at(index),
          endAt: at(index + 60),
          reason: `burst ${index}`,
        },
      }),
    ),
  );
  return {
    fulfilled: settled.filter((result) => result.status === 'fulfilled'),
    rejected: settled.filter(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    ),
  };
}
