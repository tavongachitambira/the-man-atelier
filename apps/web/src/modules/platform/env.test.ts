import { describe, expect, it } from 'vitest';
import {
  DEV_DEFAULT_REPLY_WINDOW_HOURS,
  EnvValidationError,
  localMailSettings,
  parseServerEnv,
  replyWindowHours,
} from './env';

const valid = {
  APP_ENV: 'local',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: 'postgresql://atelier:atelier_dev_password@localhost:5432/atelier',
};

describe('parseServerEnv', () => {
  it('accepts a complete local configuration and defaults NODE_ENV', () => {
    const env = parseServerEnv(valid);
    expect(env.APP_ENV).toBe('local');
    expect(env.NODE_ENV).toBe('development');
    expect(env.DATABASE_URL).toBe(valid.DATABASE_URL);
  });

  it('refuses to start when a required variable is missing, naming it', () => {
    const { DATABASE_URL: _omitted, ...withoutDatabase } = valid;
    expect(() => parseServerEnv(withoutDatabase)).toThrow(EnvValidationError);
    expect(() => parseServerEnv(withoutDatabase)).toThrow(/DATABASE_URL/);
  });

  it('does not treat a missing APP_ENV as local', () => {
    const { APP_ENV: _omitted, ...withoutAppEnv } = valid;
    expect(() => parseServerEnv(withoutAppEnv)).toThrow(/APP_ENV/);
  });

  it('rejects a DATABASE_URL that is not a PostgreSQL URL', () => {
    expect(() => parseServerEnv({ ...valid, DATABASE_URL: 'mysql://localhost/db' })).toThrow(
      /DATABASE_URL: must be a postgresql:\/\/ URL/,
    );
  });

  it('rejects a non-http(s) APP_URL', () => {
    expect(() => parseServerEnv({ ...valid, APP_URL: 'ftp://example.test' })).toThrow(/APP_URL/);
  });

  it('requires https for APP_URL in production', () => {
    expect(() => parseServerEnv({ ...valid, APP_ENV: 'production' })).toThrow(
      /APP_URL: must use https in production/,
    );
    expect(
      parseServerEnv({ ...valid, APP_ENV: 'production', APP_URL: 'https://example.test' }).APP_ENV,
    ).toBe('production');
  });

  it('never echoes a rejected value, because values can be secrets', () => {
    const secretish = 'not-a-url-hunter2-s3cret';
    try {
      parseServerEnv({ ...valid, DATABASE_URL: secretish });
      expect.unreachable('should have thrown');
    } catch (error) {
      expect(error).toBeInstanceOf(EnvValidationError);
      expect((error as EnvValidationError).message).not.toContain('hunter2');
      expect((error as EnvValidationError).message).not.toContain('s3cret');
    }
  });
});

describe('REPLY_WINDOW_HOURS (Q-020, an owner decision)', () => {
  it('is optional, and an empty value means not set', () => {
    expect(parseServerEnv(valid).REPLY_WINDOW_HOURS).toBeUndefined();
    expect(parseServerEnv({ ...valid, REPLY_WINDOW_HOURS: '' }).REPLY_WINDOW_HOURS).toBeUndefined();
  });

  it('is a whole number of hours from 1 to 336', () => {
    expect(parseServerEnv({ ...valid, REPLY_WINDOW_HOURS: '48' }).REPLY_WINDOW_HOURS).toBe(48);
    for (const bad of ['0', '-1', '1.5', '337', 'two days']) {
      expect(() => parseServerEnv({ ...valid, REPLY_WINDOW_HOURS: bad })).toThrow(
        EnvValidationError,
      );
    }
  });

  it('falls back to the DEV DEFAULT only in local development', () => {
    expect(DEV_DEFAULT_REPLY_WINDOW_HOURS).toBe(24);
    expect(replyWindowHours({ APP_ENV: 'local' })).toBe(24);
    expect(replyWindowHours({ APP_ENV: 'preview' })).toBeNull();
    expect(replyWindowHours({ APP_ENV: 'production' })).toBeNull();
    expect(replyWindowHours({ APP_ENV: 'production', REPLY_WINDOW_HOURS: 12 })).toBe(12);
    expect(replyWindowHours({ APP_ENV: 'local', REPLY_WINDOW_HOURS: 12 })).toBe(12);
  });
});

describe('job and e-mail settings', () => {
  it('are optional, and empty means not set', () => {
    const env = parseServerEnv({ ...valid, CRON_SECRET: '', EMAIL_FROM: '', MAILPIT_URL: '' });
    expect(env.CRON_SECRET).toBeUndefined();
    expect(env.EMAIL_FROM).toBeUndefined();
    expect(env.MAILPIT_URL).toBeUndefined();
  });

  it('refuse a short secret, a bad sender and a non-web mail URL', () => {
    for (const bad of [
      { CRON_SECRET: 'too-short' },
      { EMAIL_FROM: 'not-an-address' },
      { MAILPIT_URL: 'smtp://x:25' },
    ]) {
      expect(() => parseServerEnv({ ...valid, ...bad })).toThrow(EnvValidationError);
    }
  });

  it('send local mail to Mailpit by default, and have no transport anywhere else', () => {
    expect(localMailSettings({ APP_ENV: 'local' })).toEqual({
      url: 'http://127.0.0.1:8025',
      from: 'bookings@example.test',
    });
    expect(
      localMailSettings({
        APP_ENV: 'local',
        MAILPIT_URL: 'http://mail:8025',
        EMAIL_FROM: 'a@example.com',
      }),
    ).toEqual({
      url: 'http://mail:8025',
      from: 'a@example.com',
    });
    expect(localMailSettings({ APP_ENV: 'preview', MAILPIT_URL: 'http://mail:8025' })).toBeNull();
    expect(localMailSettings({ APP_ENV: 'production' })).toBeNull();
  });
});
