// Import-boundary rules (docs/10-development/repository-structure.md §5, docs/05-architecture/architecture-design.md §1).
// Built on ESLint's own `no-restricted-imports`, so they need no extra dependency and run inside `pnpm lint`.
// Limits (recorded in docs/12-maintenance/technical-debt.md): these match import specifiers, not resolved
// files, so they cannot see import cycles or relative paths that climb into another module from the
// application and data layers.
//
// Domain code (apps/web/src/modules/<name>/domain) is held to a stricter standard (unit-testing.md §2,
// ADR-0011): it is pure, so it imports no package from the monorepo, no framework, no Node built-in, no other
// module and no application or data code, and its non-test files read no clock and no randomness. Time and
// randomness come in as parameters, so a test can fix them.

/** Which domain modules each module may import (architecture-design.md §1, "May depend on"). */
export const MODULE_DEPENDENCIES = {
  'catalog-services': [],
  scheduling: ['catalog-services'],
  booking: ['scheduling', 'catalog-services', 'customers', 'notifications'],
  customers: [],
  content: ['media'],
  media: [],
  notifications: [],
  identity: [],
  commerce: ['catalog-services', 'customers', 'notifications'],
  // Read-only on every other module at the data level; imports their public APIs only.
  'analytics-admin': [
    'catalog-services',
    'scheduling',
    'booking',
    'customers',
    'content',
    'media',
    'notifications',
    'identity',
    'commerce',
  ],
  // Infrastructure: every module may use it; it may import no domain module.
  platform: [],
};

const SOURCE_FILES = '**/*.{ts,tsx,mts,cts,js,jsx,mjs}';
const WEB_SRC = 'apps/web/src';

const rule = (restrictions) => ({
  'no-restricted-imports': ['error', restrictions],
});

const deepModuleImport = {
  group: ['@/modules/*/*', '@/modules/*/**'],
  message:
    'A module is imported only through its public index ("@/modules/<name>"). Inside a module use relative imports.',
};

const noDatabasePackage = {
  group: ['@repo/database', '@repo/database/*'],
  message: 'UI code never touches the database package. Call an application service from a module.',
};

const noApps = {
  group: ['@repo/web', '@repo/web/*', '**/apps/**', 'apps/**'],
  message: 'Packages never import from apps.',
};

const getDatabasePath = {
  name: '@/modules/platform',
  importNames: ['getDatabase'],
  message: 'UI code never queries the database. Call an application service from a module.',
};

/** Imports domain code may not make, on top of the module rules. */
const domainPatterns = [
  {
    group: ['@repo/*'],
    message:
      'Domain code is pure: it imports no package from the monorepo (no database). Take plain data as parameters.',
  },
  {
    group: [
      'next',
      'next/*',
      'react',
      'react/*',
      'react-dom',
      'react-dom/*',
      'server-only',
      'client-only',
    ],
    message: 'Domain code is framework-free.',
  },
  { group: ['node:*'], message: 'Domain code does no input or output.' },
  {
    group: ['@/modules/**'],
    message:
      'Domain code imports no module. Take plain data as parameters and let the application layer call other modules.',
  },
  {
    group: ['**/data', '**/data/**', '**/application', '**/application/**', '../../**'],
    message:
      'Domain code imports only domain code of its own module (domain/ is flat: no climbing out of it).',
  },
];
const domainPaths = ['..', '../index', '../index.ts'].map((name) => ({
  name,
  message:
    'Domain code never imports its own module index: that pulls in application and data code.',
}));

const NO_CLOCK =
  'Domain code reads no clock and no randomness. Take the instant (or the value) as a parameter.';

export function boundaryConfigs() {
  const configs = [];

  // Packages: nothing imports apps.
  configs.push({
    name: 'boundaries/packages',
    files: [`packages/**/${SOURCE_FILES}`],
    ...{ rules: rule({ patterns: [noApps] }) },
  });
  // validators imports nothing from the monorepo.
  configs.push({
    name: 'boundaries/validators',
    files: [`packages/validators/**/${SOURCE_FILES}`],
    rules: rule({
      patterns: [
        noApps,
        { group: ['@repo/*'], message: '@repo/validators imports nothing else from the monorepo.' },
      ],
    }),
  });
  // database does not depend on validators.
  configs.push({
    name: 'boundaries/database',
    files: [`packages/database/**/${SOURCE_FILES}`],
    rules: rule({
      patterns: [
        noApps,
        {
          group: ['@repo/validators'],
          message: '@repo/database does not depend on @repo/validators.',
        },
      ],
    }),
  });

  // apps/web: modules expose only their index.
  configs.push({
    name: 'boundaries/web-modules-public-api',
    files: [`${WEB_SRC}/**/${SOURCE_FILES}`],
    rules: rule({ patterns: [deepModuleImport] }),
  });
  // apps/web UI: routes and components never reach the database.
  configs.push({
    name: 'boundaries/web-ui',
    files: [`${WEB_SRC}/app/**/${SOURCE_FILES}`, `${WEB_SRC}/components/**/${SOURCE_FILES}`],
    rules: rule({ patterns: [deepModuleImport, noDatabasePackage], paths: [getDatabasePath] }),
  });

  // Each module: dependencies point down the table; platform imports no domain module.
  const moduleNames = Object.keys(MODULE_DEPENDENCIES);
  for (const name of moduleNames) {
    const allowed = new Set([name, 'platform', ...MODULE_DEPENDENCIES[name]]);
    const forbidden =
      name === 'platform'
        ? [
            {
              group: ['@/modules/*'],
              message: 'platform may not import any module (architecture-design.md §1, rule 3).',
            },
          ]
        : moduleNames
            .filter((other) => !allowed.has(other))
            .map((other) => ({
              group: [`@/modules/${other}`],
              message: `${name} may not depend on ${other}: dependencies point down the module table (architecture-design.md §1).`,
            }));
    configs.push({
      name: `boundaries/module-${name}`,
      files: [`${WEB_SRC}/modules/${name}/**/${SOURCE_FILES}`],
      rules: rule({ patterns: [deepModuleImport, ...forbidden] }),
    });
    // A later block replaces the rule's options for domain files, so it repeats the module rules.
    configs.push({
      name: `boundaries/domain-${name}`,
      files: [`${WEB_SRC}/modules/${name}/domain/**/${SOURCE_FILES}`],
      rules: rule({
        patterns: [deepModuleImport, ...forbidden, ...domainPatterns],
        paths: domainPaths,
      }),
    });
  }

  // Domain code (tests excepted) reads no clock and no randomness.
  configs.push({
    name: 'boundaries/domain-no-clock',
    files: [`${WEB_SRC}/modules/*/domain/**/${SOURCE_FILES}`],
    ignores: [`${WEB_SRC}/modules/*/domain/**/*.test.*`],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Date', property: 'now', message: NO_CLOCK },
        { object: 'Math', property: 'random', message: NO_CLOCK },
        { object: 'performance', property: 'now', message: NO_CLOCK },
        { object: 'Temporal', property: 'Now', message: NO_CLOCK },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: NO_CLOCK },
        { selector: "CallExpression[callee.name='Date']", message: NO_CLOCK },
      ],
    },
  });
  return configs;
}
