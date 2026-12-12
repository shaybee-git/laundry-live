import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const IGNORES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
  '**/.expo/**',
  '**/.next/**',
  '**/android/**',
  '**/ios/**',
  '**/next-env.d.ts',
  '**/nativewind-env.d.ts',
  '**/expo-env.d.ts',
];

/**
 * Feature-folder boundaries (docs/CODE_STRUCTURE.md):
 * routes → features → shared → packages. A feature may use another feature
 * only through its `index.ts`. npm and workspace packages are always allowed
 * (the dependencies rule only checks local files).
 *
 * @param {string} routesDir folder holding routes: `app` (Expo) or `src/app` (Next.js)
 * @param {string} srcDir folder holding features and shared code
 */
function boundaryRules(routesDir, srcDir) {
  return {
    files: ['**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': [
        { type: 'routes', pattern: `${routesDir}/**`, partialMatch: false },
        {
          type: 'feature',
          pattern: `${srcDir}/features/*`,
          partialMatch: false,
          capture: ['featureName'],
        },
        {
          type: 'shared',
          pattern: `${srcDir}/{components,hooks,lib,providers,constants,types,i18n}/**`,
          partialMatch: false,
        },
      ],
      'boundaries/legacy-templates': false,
      'import/resolver': { typescript: { alwaysTryTypes: true } },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'routes' } },
              allow: { to: { element: { type: ['routes', 'feature', 'shared'] } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: {
                  element: {
                    type: 'feature',
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: { element: { type: 'feature', fileInternalPath: 'index.ts' } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: { element: { type: 'shared' } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: 'shared' } } },
            },
          ],
        },
      ],
    },
  };
}

/**
 * Shared ESLint flat config.
 *
 * @param {object} options
 * @param {string} options.tsconfigRootDir pass `import.meta.dirname`
 * @param {boolean} [options.react] enable React hooks rules
 * @param {'browser' | 'node' | 'react-native'} [options.env]
 * @param {{ routesDir: string, srcDir: string }} [options.boundaries] enforce feature-folder layers
 * @param {import('eslint').Linter.Config[]} [options.extra] app-specific configs (e.g. Next.js)
 */
export function createConfig({
  tsconfigRootDir,
  react = false,
  env = 'node',
  boundaries: layout,
  extra = [],
}) {
  const envGlobals = env === 'browser' ? globals.browser : env === 'node' ? globals.node : {};
  return tseslint.config(
    { ignores: IGNORES },
    js.configs.recommended,
    ...tseslint.configs.recommendedTypeChecked,
    {
      languageOptions: {
        globals: { ...globals.es2024, ...envGlobals },
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      linterOptions: { reportUnusedDisableDirectives: 'error' },
      rules: {
        'no-console': ['error', { allow: ['warn', 'error'] }],
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/consistent-type-imports': [
          'error',
          { fixStyle: 'inline-type-imports' },
        ],
        '@typescript-eslint/no-unused-vars': [
          'error',
          { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
        ],
        '@typescript-eslint/ban-ts-comment': [
          'error',
          { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' },
        ],
      },
    },
    {
      // Plain JS config files (metro, babel, tailwind) are not in a tsconfig.
      files: ['**/*.{js,mjs,cjs}'],
      ...tseslint.configs.disableTypeChecked,
      languageOptions: {
        ...tseslint.configs.disableTypeChecked.languageOptions,
        globals: { ...globals.node },
      },
    },
    {
      // `.js`/`.cjs` tool configs (metro, babel, tailwind) are CommonJS.
      files: ['**/*.{js,cjs}'],
      languageOptions: { sourceType: 'commonjs' },
      rules: { '@typescript-eslint/no-require-imports': 'off' },
    },
    {
      files: ['**/*.{js,mjs,cjs}'],
      rules: { '@typescript-eslint/consistent-type-imports': 'off' },
    },
    ...(react ? [reactHooks.configs.flat['recommended-latest']] : []),
    ...(layout ? [boundaryRules(layout.routesDir, layout.srcDir)] : []),
    ...extra,
    prettier,
  );
}
