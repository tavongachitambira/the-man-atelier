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
