// https://docs.expo.dev/guides/using-eslint/
const fs = require('node:fs');
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const FEATURES = fs
  .readdirSync(path.resolve('src/features'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const RELATIVE_PARENT = {
  group: ['../*', '../**'],
  message: 'Use an absolute `@/` import instead of climbing with `../`.',
};

const ASYNC_STORAGE = {
  name: '@react-native-async-storage/async-storage',
  message: 'Session data goes through `@/lib/storage/session-storage` (SecureStore).',
};

function featureBoundary(ownFeature) {
  return {
    group: ['@/features/*/**', ...(ownFeature ? [`!@/features/${ownFeature}/**`] : [])],
    message: "Import another feature only through its barrel (`@/features/<name>`), never its internals.",
  };
}

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'scripts/*', '.expo/*'],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [ASYNC_STORAGE], patterns: [RELATIVE_PARENT, featureBoundary(null)] },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message: 'Read env through the typed config in `@/lib/config/public-env`.',
        },
      ],
      'no-restricted-syntax': [
        'warn',
        {
          selector: "CallExpression[callee.object.name='Alert'][callee.property.name='alert']",
          message: 'Use `useAppAlert()` / `showGlobalAlert()` from `@/components/ui`.',
        },
      ],
      // `export const X = {...} as const` + `export type X = ...` is the project's enum replacement.
      '@typescript-eslint/no-redeclare': 'off',
      // React Compiler rules flag long-standing patterns in screens not yet migrated to feature hooks.
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
    },
  },
  ...FEATURES.map((feature) => ({
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [ASYNC_STORAGE], patterns: [RELATIVE_PARENT, featureBoundary(feature)] },
      ],
    },
  })),
  {
    files: ['src/features/*/screens/**/*.tsx', 'src/features/*/components/**/*.tsx', 'src/app/**/*.tsx'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'warn',
        {
          patterns: [
            {
              group: ['@/features/*/api/*', '@/lib/api/api-client'],
              message: 'Screens and components call feature hooks; only hooks call `api/`.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/lib/config/public-env.ts'],
    rules: { 'no-restricted-properties': 'off' },
  },
]);
