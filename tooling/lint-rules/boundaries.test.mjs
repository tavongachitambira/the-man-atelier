import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { boundaryConfigs, MODULE_DEPENDENCIES } from './boundaries.mjs';

// Proves the boundary rules actually fire (and stay quiet for legal imports), so a config mistake cannot
// silently turn them off. Run with: pnpm test:tooling

const root = fileURLToPath(new URL('../../', import.meta.url));
const eslint = new ESLint({
  cwd: root,
  overrideConfigFile: true,
  overrideConfig: [
    { languageOptions: { ecmaVersion: 'latest', sourceType: 'module' } },
    ...boundaryConfigs(),
  ],
});

async function violations(filePath, code) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((message) => message.ruleId === 'no-restricted-imports');
}

const web = (p) => `apps/web/src/${p}`;

async function clockViolations(filePath, code) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter(
    (message) =>
      message.ruleId === 'no-restricted-properties' || message.ruleId === 'no-restricted-syntax',
  );
}

test('UI code may not import the database package or getDatabase', async () => {
  assert.equal(
    (await violations(web('app/page.tsx'), "import { x } from '@repo/database';")).length,
    1,
  );
  assert.equal(
    (await violations(web('components/a.tsx'), "import { x } from '@repo/database/testing';"))
      .length,
    1,
  );
  assert.equal(
    (await violations(web('app/page.tsx'), "import { getDatabase } from '@/modules/platform';"))
      .length,
    1,
  );
  assert.equal(
    (await violations(web('app/page.tsx'), "import { checkReadiness } from '@/modules/platform';"))
      .length,
    0,
  );
});

test('modules are imported through their index only', async () => {
  assert.equal(
    (await violations(web('app/page.tsx'), "import { x } from '@/modules/platform/env';")).length,
    1,
  );
  assert.equal(
    (
      await violations(
        web('modules/booking/a.ts'),
        "import { x } from '@/modules/scheduling/data/repo';",
      )
    ).length,
    1,
  );
  assert.equal(
    (await violations(web('modules/booking/a.ts'), "import { x } from './domain/state';")).length,
    0,
  );
});

test('platform may not import any domain module', async () => {
  assert.equal(
    (await violations(web('modules/platform/a.ts'), "import { x } from '@/modules/booking';"))
      .length,
    1,
  );
  assert.equal(
    (await violations(web('modules/platform/a.ts'), "import { x } from '@repo/validators';"))
      .length,
    0,
  );
});

test('dependencies point down the module table', async () => {
  const importing = (from, to) =>
    violations(web(`modules/${from}/a.ts`), `import { x } from '@/modules/${to}';`);
  assert.equal(
    (await importing('scheduling', 'booking')).length,
    1,
    'scheduling -> booking is upward',
  );
  assert.equal((await importing('scheduling', 'catalog-services')).length, 0);
  assert.equal((await importing('scheduling', 'platform')).length, 0);
  assert.equal((await importing('booking', 'scheduling')).length, 0);
  assert.equal((await importing('booking', 'commerce')).length, 1);
  assert.equal((await importing('customers', 'booking')).length, 1);
  assert.equal((await importing('analytics-admin', 'booking')).length, 0);
});

test('module data layers may use the database package', async () => {
  assert.equal(
    (
      await violations(
        web('modules/scheduling/data/repo.ts'),
        "import { createPrismaClient } from '@repo/database';",
      )
    ).length,
    0,
  );
});

test('packages never import apps, and validators/database stay independent', async () => {
  assert.equal(
    (await violations('packages/database/src/a.ts', "import { x } from '@repo/web';")).length,
    1,
  );
  assert.equal(
    (await violations('packages/database/src/a.ts', "import { x } from '../../../apps/web/src/a';"))
      .length,
    1,
  );
  assert.equal(
    (await violations('packages/database/src/a.ts', "import { x } from '@repo/validators';"))
      .length,
    1,
  );
  assert.equal(
    (await violations('packages/validators/src/a.ts', "import { x } from '@repo/database';"))
      .length,
    1,
  );
  assert.equal(
    (await violations('packages/validators/src/a.ts', "import { z } from 'zod';")).length,
    0,
  );
});

test('the rule table lists exactly the modules in architecture-design.md', () => {
  const doc = readFileSync(
    new URL('../../docs/05-architecture/architecture-design.md', import.meta.url),
    'utf8',
  );
  const documented = [...doc.matchAll(/^\| `([a-z-]+)`/gm)].map((match) => match[1]).sort();
  assert.deepEqual(Object.keys(MODULE_DEPENDENCIES).sort(), documented);
});

test('domain code is pure: no packages, frameworks, built-ins, modules, or application and data code', async () => {
  const domain = web('modules/scheduling/domain/engine.ts');
  const illegal = [
    "import { createPrismaClient } from '@repo/database';",
    "import { z } from '@repo/validators';",
    "import { connection } from 'next/server';",
    "import { useState } from 'react';",
    "import 'server-only';",
    "import { readFileSync } from 'node:fs';",
    "import { x } from '@/modules/catalog-services';",
    "import { x } from '@/modules/platform';",
    "import { x } from '../data/scheduling-repository';",
    "import { x } from '../application/availability';",
    "import { x } from '../../catalog-services/domain/money';",
    "import { x } from '..';",
    "import { x } from '../index';",
  ];
  for (const code of illegal) {
    assert.equal((await violations(domain, code)).length, 1, code);
  }
  const legal = [
    "import { x } from './time';",
    "import type { Slot } from './types';",
    "import fc from 'fast-check';",
    "import { describe } from 'vitest';",
  ];
  for (const code of legal) {
    assert.equal((await violations(domain, code)).length, 0, code);
  }
  // The same imports are fine one layer up: only domain code is held to this standard.
  const application = web('modules/scheduling/application/availability.ts');
  assert.equal((await violations(application, "import { x } from '@repo/database';")).length, 0);
  assert.equal((await violations(application, "import { x } from '../data/repo';")).length, 0);
  assert.equal((await violations(application, "import { x } from 'next/server';")).length, 0);
});

test('domain code still obeys the module rules', async () => {
  // A deep import into a module it may not depend on matches several patterns; it must be flagged at least once.
  const domain = web('modules/catalog-services/domain/x.ts');
  const found = await violations(domain, "import { x } from '@/modules/scheduling/domain/x';");
  assert.ok(found.length >= 1);
});

test('domain code reads no clock and no randomness, except in tests', async () => {
  const domain = web('modules/scheduling/domain/engine.ts');
  const illegal = [
    'export const a = Date.now();',
    'export const b = new Date();',
    'export const c = Date();',
    'export const d = Math.random();',
    'export const e = performance.now();',
    'export const f = Temporal.Now.instant();',
  ];
  for (const code of illegal) {
    assert.equal((await clockViolations(domain, code)).length, 1, code);
  }
  const legal = [
    'export const a = new Date(0);',
    'export const b = Date.UTC(2026, 11, 15);',
    "export const c = Date.parse('2026-12-15T00:00:00Z');",
    "export const d = Temporal.PlainDate.from('2026-12-15');",
  ];
  for (const code of legal) {
    assert.equal((await clockViolations(domain, code)).length, 0, code);
  }
  // Tests, and every other layer, may read the clock (the application layer injects it).
  assert.equal(
    (
      await clockViolations(
        web('modules/scheduling/domain/engine.test.ts'),
        'export const a = Date.now();',
      )
    ).length,
    0,
  );
  assert.equal(
    (
      await clockViolations(
        web('modules/scheduling/application/availability.ts'),
        'export const a = Date.now();',
      )
    ).length,
    0,
  );
});
