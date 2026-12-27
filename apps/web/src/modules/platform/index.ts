// Public API of the platform module (architecture-design.md §1): configuration, logging, health.
// Other code imports from '@/modules/platform' only, never from files inside it.
export { EnvValidationError, getServerEnv, parseServerEnv, serverEnvSchema } from './env';
export type { ServerEnv } from './env';
export { log } from './logger';
export { checkReadiness } from './readiness';
// For data layers of modules. UI code (src/app, src/components) must never import this: lint-enforced.
export { getDatabase } from './database';
export type { DbClient } from './database';
export { consumeRateLimit } from './rate-limit';
export { clientIpFrom } from './client-ip';
export { DEV_DEFAULT_REPLY_WINDOW_HOURS, replyWindowHours } from './env';
export type { RateLimitDecision, RateLimitRule } from './rate-limit';
