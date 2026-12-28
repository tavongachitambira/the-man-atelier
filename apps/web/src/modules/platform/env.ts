import 'server-only';
import { z } from 'zod';

// Validated server configuration (docs/10-development/environment-variables.md §1). The app refuses to
// start when a required value is missing or malformed. Only variables that Slice 0 uses are declared;
// each later slice adds its own (auth, email, media, jobs) when the code that needs it lands.

const isPostgresUrl = (value: string): boolean => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'postgresql:' || protocol === 'postgres:';
  } catch {
    return false;
  }
};

export const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    /** Deployment environment name. Required: a missing value must never silently mean "local". */
    APP_ENV: z.enum(['local', 'preview', 'production']),
    /** Hours the owner has to answer a request (BR-BKG-004, Q-020). Empty means not set. */
    REPLY_WINDOW_HOURS: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.coerce.number().int().positive().max(336).optional(),
    ),
    /** Shared secret the scheduler sends to job routes (backend-architecture.md §3). */
    CRON_SECRET: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.string().min(32).optional(),
    ),
    /** Sender address of transactional e-mail. */
    EMAIL_FROM: z.preprocess((value) => (value === '' ? undefined : value), z.email().optional()),
    /** Local development only: the Mailpit web server that accepts messages over HTTP. */
    MAILPIT_URL: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.url({ protocol: /^https?$/ }).optional(),
    ),
    /** Canonical origin, used in emails and redirects. */
    APP_URL: z.url({ protocol: /^https?$/ }),
    /** App-role connection (DML only in deployed environments). */
    DATABASE_URL: z.string().refine(isPostgresUrl, { error: 'must be a postgresql:// URL' }),
  })
  .refine((env) => env.APP_ENV !== 'production' || env.APP_URL.startsWith('https://'), {
    error: 'must use https in production',
    path: ['APP_URL'],
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Names the offending variables and the problem; never echoes a value (values can be secrets). */
export class EnvValidationError extends Error {
  readonly problems: readonly string[];

  constructor(problems: readonly string[]) {
    super(`Invalid environment configuration:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    this.name = 'EnvValidationError';
    this.problems = problems;
  }
}

export function parseServerEnv(source: Readonly<Record<string, string | undefined>>): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (result.success) return result.data;
  throw new EnvValidationError(
    result.error.issues.map(
      (issue) => `${issue.path.join('.') || '(environment)'}: ${issue.message}`,
    ),
  );
}

let cached: ServerEnv | undefined;

/** The validated environment for this process (parsed once). */
export function getServerEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}

/** DEV DEFAULT, not a business fact: used only when APP_ENV is local and no window is set (Q-020). */
export const DEV_DEFAULT_REPLY_WINDOW_HOURS = 24;

/**
 * The owner's reply window in hours, or null if it has not been decided for this environment. Outside local
 * development it must be set, so that no guest is ever promised an answer within a made-up time: without it
 * booking requests are refused as unavailable, and the rest of the site keeps working.
 */
export function replyWindowHours(
  env: Pick<ServerEnv, 'APP_ENV' | 'REPLY_WINDOW_HOURS'> = getServerEnv(),
): number | null {
  if (env.REPLY_WINDOW_HOURS !== undefined) return env.REPLY_WINDOW_HOURS;
  return env.APP_ENV === 'local' ? DEV_DEFAULT_REPLY_WINDOW_HOURS : null;
}

export const cronSecret = (env: Pick<ServerEnv, 'CRON_SECRET'> = getServerEnv()): string | null =>
  env.CRON_SECRET ?? null;

export const appUrl = (env: Pick<ServerEnv, 'APP_URL'> = getServerEnv()): string => env.APP_URL;

/** DEV DEFAULTS, used only when APP_ENV is local: Mailpit from docker-compose.yml and a made-up sender. */
export const DEV_DEFAULT_MAILPIT_URL = 'http://127.0.0.1:8025';
export const DEV_DEFAULT_EMAIL_FROM = 'bookings@example.test';

/**
 * Where local development sends e-mail, or null outside local: there is no production e-mail adapter until
 * the provider is decided (ADR-0010, KI-30), so queued messages wait in the outbox instead of being lost.
 */
export function localMailSettings(
  env: Pick<ServerEnv, 'APP_ENV' | 'MAILPIT_URL' | 'EMAIL_FROM'> = getServerEnv(),
): { readonly url: string; readonly from: string } | null {
  if (env.APP_ENV !== 'local') return null;
  return {
    url: env.MAILPIT_URL ?? DEV_DEFAULT_MAILPIT_URL,
    from: env.EMAIL_FROM ?? DEV_DEFAULT_EMAIL_FROM,
  };
}
