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
