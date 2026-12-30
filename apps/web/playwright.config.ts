import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run a real browser against the built app (`pnpm build` first), PostgreSQL with the
// migrations and the DEV DEFAULT seed, and Mailpit (docs/09-testing-and-quality/testing-strategy.md).

// Local runs read the root .env.local; CI passes the environment directly.
const rootEnvFile = fileURLToPath(new URL('../../.env.local', import.meta.url));
if (existsSync(rootEnvFile)) process.loadEnvFile(rootEnvFile);

const port = 3100;
const baseURL = `http://localhost:${port}`;
// Set before any worker starts, so the server and the tests share them.
process.env.APP_ENV ||= 'local';
process.env.CRON_SECRET ||= randomBytes(32).toString('hex');

// For machines that cannot download Playwright's own browser: the path of an installed Chromium.
const executablePath = process.env.E2E_CHROMIUM_PATH;

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  // One database behind one server: tests take turns.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'phone-without-javascript', use: { ...devices['Pixel 7'], javaScriptEnabled: false } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: `pnpm exec next start --port ${port}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    // E-mailed links must point at this server.
    env: { APP_URL: baseURL },
  },
});
