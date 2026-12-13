import 'server-only';

type Level = 'info' | 'warn' | 'error';

/**
 * One structured JSON log line to stdout/stderr. Fields must never contain personal data, tokens, secrets
 * or raw error text (SEC-018); pass stable event names and correlation ids only.
 */
export function log(
  level: Level,
  event: string,
  fields: Readonly<Record<string, string | number | boolean>> = {},
): void {
  const line = JSON.stringify({ level, event, time: new Date().toISOString(), ...fields });
  if (level === 'error') console.error(line);
  else console.log(line);
}
