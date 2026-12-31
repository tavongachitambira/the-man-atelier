const CODE_KEYS = new Set(['code', 'originalCode', 'sqlState', 'sqlstate']);

/**
 * True if the error, or anything it wraps, carries the given PostgreSQL SQLSTATE (for example 23P01 for an
 * exclusion violation). Prisma wraps driver errors, so the code can sit several levels down.
 */
export function hasSqlState(error: unknown, sqlState: string, depth = 0): boolean {
  if (depth > 6 || error === null || typeof error !== 'object') return false;
  for (const [key, value] of Object.entries(error)) {
    if (CODE_KEYS.has(key) && value === sqlState) return true;
    if (typeof value === 'object' && hasSqlState(value, sqlState, depth + 1)) return true;
  }
  const cause = (error as { cause?: unknown }).cause;
  return cause !== undefined && hasSqlState(cause, sqlState, depth + 1);
}

export const EXCLUSION_VIOLATION = '23P01';
/** Writers that each wait on the other's uncommitted row: one of them is refused with this. */
export const DEADLOCK_DETECTED = '40P01';
export const CHECK_VIOLATION = '23514';
export const FOREIGN_KEY_VIOLATION = '23503';
/** Raised by ON DELETE RESTRICT (NO ACTION raises 23503 instead). */
export const RESTRICT_VIOLATION = '23001';
export const UNIQUE_VIOLATION = '23505';
