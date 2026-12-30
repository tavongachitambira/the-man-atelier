import { randomInt, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import type axeCore from 'axe-core';
import pg from 'pg';

// The guest request journey in a real browser, on a phone with and without JavaScript and on a desktop.

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const mailpit = process.env.MAILPIT_URL || 'http://127.0.0.1:8025';

/** A fresh address for each test, so one test's (or run's) rate limit never spills into the next. */
test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({
    'x-forwarded-for': `198.18.${randomInt(256)}.${randomInt(1, 255)}`,
  });
});

/** Every accessibility rule, colour contrast included, in the light and the dark colour scheme. */
async function expectAccessible(page: Page): Promise<void> {
  if (test.info().project.use.javaScriptEnabled === false) return; // axe needs scripting
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.addScriptTag({ path: axePath });
    const violations = await page.evaluate(async () => {
      const { axe } = window as unknown as { axe: typeof axeCore };
      const result = await axe.run(document);
      return result.violations.map(
        (violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(' ')}`,
      );
    });
    expect(violations, `${colorScheme} scheme`).toEqual([]);
  }
}

async function chooseServices(page: Page): Promise<void> {
  await page.goto('/book');
  await page.locator('input[name="service"]').nth(1).check(); // a "from" price with factors
  await page.getByRole('button', { name: 'Show times' }).click();
  await expect(page.getByRole('heading', { name: '2. Times' })).toBeVisible();
}

const offeredTimes = (page: Page): Promise<string[]> =>
  page
    .getByLabel('First choice')
    .locator('option')
    .evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value).filter(Boolean));

/**
 * A time from the far end of the list, counting back from the last: far enough ahead that it cannot slip
 * inside the notice period while the test runs.
 */
function fromEnd(times: readonly string[], back: number): string {
  const time = times.at(-back);
  if (!time) throw new Error(`expected at least ${back} offered times`);
  return time;
}

async function withDatabase<T>(run: (db: pg.Client) => Promise<T>): Promise<T> {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    return await run(db);
  } finally {
    await db.end();
  }
}

/** Takes a time out of the calendar, as another appointment or a block by the stylist would. */
const blockTime = (startMs: number): Promise<string> =>
  withDatabase(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      `insert into schedule_entry (id, staff_id, kind, start_at, end_at)
       select gen_random_uuid(), id, 'BLOCK', to_timestamp($1), to_timestamp($1) + interval '30 minutes'
         from staff where is_active limit 1
       returning id`,
      [startMs / 1000],
    );
    if (!rows[0]) throw new Error('no stylist to block time for');
    return rows[0].id;
  });

const unblock = (id: string) =>
  withDatabase((db) => db.query('delete from schedule_entry where id = $1', [id]));

const storedRequest = (reference: string) =>
  withDatabase(async (db) => {
    const { rows } = await db.query<{
      status: string;
      has_reply_by: boolean;
      times: number;
      queued: number;
    }>(
      `select a.status, a.reply_by is not null as has_reply_by,
              (select count(*)::int from appointment_preference p where p.appointment_id = a.id) as times,
              (select count(*)::int from outbox_event e where e.aggregate_id = a.id) as queued
         from appointment a where a.public_ref = $1`,
      [reference],
    );
    return rows[0];
  });

/** Runs the scheduled job that sends queued e-mail, then returns the link in the guest's message. */
async function emailedLink(request: APIRequestContext, to: string): Promise<string> {
  const job = await request.post('/api/jobs/outbox', {
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  expect(job.ok(), `outbox job answered ${job.status()}`).toBe(true);

  const search = `${mailpit}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`;
  let messages: { ID: string }[] = [];
  await expect
    .poll(async () => {
      messages = ((await (await request.get(search)).json()) as { messages: { ID: string }[] })
        .messages;
      return messages.length;
    })
    .toBe(1);
  const message = (await (
    await request.get(`${mailpit}/api/v1/message/${messages[0]?.ID}`)
  ).json()) as { Text: string };
  const link = /https?:\/\/\S+\/manage\/[A-Za-z0-9_-]{43}/.exec(message.Text)?.[0];
  if (!link) throw new Error('the e-mail has no manage link');
  return link;
}

test('TC-BKG-001: a guest sends a request, it is stored, and the e-mailed link opens it', async ({
  page,
  request,
}) => {
  const email = `e2e-${randomUUID()}@example.test`;
  await chooseServices(page);
  await expectAccessible(page);

  // Told before sending (FR-BKG-003, TC-BKG-016).
  const review = page.getByRole('region', { name: '4. Check and send' });
  await expect(review).toContainText('Estimated price');
  await expect(review).toContainText('Allow about');
  await expect(review).toContainText(/Within \d+ hours? of sending/);
  await expect(review).toContainText('Cancellation');

  const times = await offeredTimes(page);
  const first = fromEnd(times, 1);
  const second = fromEnd(times, 2);
  await page.getByLabel('First choice').selectOption(first);
  await page.getByLabel('Alternative 1 (optional)').selectOption(second);
  await page.getByLabel('Your name').fill('Asha Kumar');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Phone').fill('98765 43210');
  await page.getByRole('button', { name: 'Send my request' }).click();

  // Its own address, safe to refresh (PG-08). Without JavaScript the browser carries the form address's
  // "#request" across the redirect, which points at nothing here.
  await expect(page).toHaveURL(/\/book\/received(#request)?$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Request sent' })).toBeVisible();
  const reference = await page.locator('.reference strong').innerText();
  await expect(page.getByText(/The stylist replies by /)).toBeVisible();
  await page.reload();
  await expect(page.locator('.reference strong')).toHaveText(reference);
  await expectAccessible(page);

  expect(await storedRequest(reference)).toEqual({
    status: 'REQUESTED',
    has_reply_by: true,
    times: 2,
    queued: 1,
  });

  const link = await emailedLink(request, email);
  // The address holds the guest's token: nothing the page requests may carry it on (SEC-004).
  const referrers: string[] = [];
  page.on('request', (sent) => {
    const referrer = sent.headers()['referer'];
    if (referrer?.includes('/manage/')) referrers.push(referrer);
  });
  await page.goto(link);
  await page.getByRole('button', { name: 'Show my request' }).click();
  await expect(page.getByText(reference)).toBeVisible();
  await expect(page.getByText('Waiting for a reply')).toBeVisible();
  expect(referrers).toEqual([]);
});

test('a refused form keeps what was typed and says what to fix', async ({ page }) => {
  await chooseServices(page);
  await page.getByLabel('Your name').fill('Asha Kumar');
  if (test.info().project.use.javaScriptEnabled !== false) {
    // Leaving a field checks it, with rules the page fetches only now.
    await page.getByLabel('Email').fill('asha');
    await page.getByLabel('Email').press('Tab');
    await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
    await page.getByLabel('Email').fill('');
  }
  // Focus stays here: the message that appears on leaving the field must not swallow the tap on Send.
  await page.getByLabel('Phone').fill('12');
  await page.getByRole('button', { name: 'Send my request' }).click();

  const summary = page.locator('.error-summary');
  await expect(summary).toContainText('Choose a time');
  await expect(summary).toContainText('Enter a phone number');
  await expect(page.getByLabel('Your name')).toHaveValue('Asha Kumar');
  await expect(page.getByLabel('Phone')).toHaveValue('12');
  await expect(page.getByLabel('Phone')).toHaveAttribute('aria-invalid', 'true');
  if (test.info().project.use.javaScriptEnabled !== false) await expect(summary).toBeFocused();
  await expectAccessible(page);
});

test('a time taken while the form was open is named, with others offered (UC-01 A1)', async ({
  page,
}) => {
  await chooseServices(page);
  const times = await offeredTimes(page);
  const taken = fromEnd(times, 1);
  const other = fromEnd(times, 15); // another day, so the block does not touch it
  await page.getByLabel('First choice').selectOption(taken);
  await page.getByLabel('Alternative 1 (optional)').selectOption(other);
  await page.getByLabel('Your name').fill('Asha Kumar');
  await page.getByLabel('Email').fill(`e2e-${randomUUID()}@example.test`);
  await page.getByLabel('Phone').fill('98765 43210');

  const block = await blockTime(Number(taken));
  try {
    await page.getByRole('button', { name: 'Send my request' }).click();

    await expect(page.locator('.error-summary')).toContainText(
      'is no longer available. Nearby times:',
    );
    await expect(page.getByLabel('First choice')).toHaveValue('');
    await expect(page.getByLabel('Alternative 1 (optional)')).toHaveValue(other);
    await expect(page.getByLabel('Your name')).toHaveValue('Asha Kumar');
    // The list was fetched again: the taken time is no longer in it.
    await expect.poll(() => offeredTimes(page)).not.toContain(taken);

    await page.getByLabel('First choice').selectOption(fromEnd(await offeredTimes(page), 1));
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Request sent' })).toBeVisible();
  } finally {
    await unblock(block);
  }
});
