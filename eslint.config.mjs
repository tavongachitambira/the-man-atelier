import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import { boundaryConfigs } from './tooling/lint-rules/boundaries.mjs';

// The type-aware rules of typescript-eslint's `recommended-type-checked` set, enabled by name because the plugin
// is already registered by eslint-config-next (no extra dependency). They catch what the compiler allows:
// floating promises, `any` leaking through, wrong template and `+` operands, redundant assertions.
const typeCheckedRules = Object.fromEntries(
  [
    'await-thenable',
    'no-array-delete',
    'no-base-to-string',
    'no-duplicate-type-constituents',
    'no-floating-promises',
    'no-for-in-array',
    'no-implied-eval',
    'no-misused-promises',
    'no-misused-spread',
    'no-redundant-type-constituents',
    'no-unnecessary-type-assertion',
    'no-unsafe-argument',
    'no-unsafe-assignment',
    'no-unsafe-call',
    'no-unsafe-enum-comparison',
    'no-unsafe-member-access',
    'no-unsafe-return',
    'no-unsafe-unary-minus',
    'only-throw-error',
    'prefer-promise-reject-errors',
    'require-await',
    'restrict-plus-operands',
    'restrict-template-expressions',
    'unbound-method',
  ].map((name) => [`@typescript-eslint/${name}`, 'error']),
);

// One flat config for the whole monorepo (docs/10-development/coding-standards.md §1).
// eslint-config-next supplies React, hooks, Next.js, import and TypeScript rules; this file adds the
// full jsx-a11y ruleset, the type-checked TypeScript rules, project conventions and the import boundaries.
export default defineConfig([
  globalIgnores([
    '**/.next/**',
    '**/.turbo/**',
    '**/node_modules/**',
    '**/generated/**',
    '**/coverage/**',
    '**/dist/**',
    '**/next-env.d.ts',
    'packages/database/prisma/migrations/**',
    'tooling/docs-check/**',
  ]),
  ...nextVitals,
  ...nextTypescript,
  {
    // Next's config registers jsx-a11y with a few rules; enable the whole recommended set (coding standards: jsx-a11y clean).
    name: 'project/a11y',
    files: ['**/*.{jsx,tsx}'],
    rules: { ...jsxA11y.flatConfigs.recommended.rules },
  },
  {
    name: 'project/typescript',
    files: ['**/*.{ts,tsx,mts,cts}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      ...typeCheckedRules,
    },
  },
  {
    name: 'project/general',
    // Pin the React version so packages without React (validators, database) lint without detection warnings.
    settings: { react: { version: '19.3' } },
    rules: {
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      // App Router only: the Pages Router rule has nothing to check.
      '@next/next/no-html-link-for-pages': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
    },
  },
  ...boundaryConfigs(),
]);
