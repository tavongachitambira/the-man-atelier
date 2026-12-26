import type { PrismaClient } from '@repo/database';
import { loadBookableStaffId } from '../data/scheduling-repository';

/** The stylist an appointment request is made with: the one whose calendar availability is computed for. */
export async function getBookableStaffId(deps: {
  readonly db: PrismaClient;
}): Promise<string | null> {
  return loadBookableStaffId(deps.db);
}
