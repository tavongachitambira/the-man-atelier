// Field lengths a form needs as attributes. Kept apart from the schemas, and importing nothing, so a page can
// use them without loading zod (NFR-PERF-002). Import from "@repo/validators/limits".

export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;
/** Room for a number typed with spaces and brackets; the result is checked as E.164. */
export const PHONE_MAX_LENGTH = 40;
