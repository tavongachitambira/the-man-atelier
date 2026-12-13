import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import { boundaryConfigs } from './tooling/lint-rules/boundaries.mjs';

// One flat config for the whole monorepo (docs/10-development/coding-standards.md §1).
// eslint-config-next supplies React, hooks, Next.js, import and TypeScript rules; this file adds the
// full jsx-a11y ruleset, type-aware promise rules, project conventions and the import boundaries.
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
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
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
