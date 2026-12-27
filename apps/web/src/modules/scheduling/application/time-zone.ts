import type { PrismaClient } from '@repo/database';
import { loadBusinessTimeZone } from '../data/scheduling-repository';

/** The documented business time zone (ADR-0011), used until the settings say otherwise. */
const DOCUMENTED_TIME_ZONE = 'Asia/Kolkata';

/** The time zone in which instants are shown to people. */
export async function getBusinessTimeZone(deps: { readonly db: PrismaClient }): Promise<string> {
  return (await loadBusinessTimeZone(deps.db)) ?? DOCUMENTED_TIME_ZONE;
}
