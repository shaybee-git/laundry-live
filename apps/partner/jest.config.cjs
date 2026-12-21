const expoPreset = require('jest-expo/jest-preset');

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // The mock API's MSW dependencies ship as .mjs only; Babel compiles them like the rest.
  transform: { ...expoPreset.transform, '\\.mjs$': expoPreset.transform['\\.[jt]sx?$'] },
  // Same Reanimated set-up as @dhulai/ui (see packages/ui/jest.config.cjs).
  resolver: '<rootDir>/jest/resolver.cjs',
  moduleNameMapper: {
    '^react-native-web/dist/cjs/exports/StyleSheet/(compiler/createReactDOMStyle|preprocess)\\.js$':
      '<rootDir>/jest/react-native-web-style.cjs',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFiles: ['./jest.setup.ts'],
  // .mjs files (ES modules only, like MSW's helpers) are always compiled.
  // pnpm keeps packages under node_modules/.pnpm/<name>@<version>/node_modules/<name>.
  transformIgnorePatterns: [
    'node_modules/(?!(?:\\.pnpm/)?((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@shopify/.*|react-native-svg|nitro-core|nativewind|react-native-css-interop|use-intl|intl-messageformat|@formatjs(\\+|/).*|@dhulai(\\+|/).*|msw|@mswjs(\\+|/).*|@msw(\\+|/).*|cookie|tough-cookie|@tanstack(\\+|/).*))(?!.*\\.mjs$)',
  ],
  testMatch: ['<rootDir>/src/**/*.test.ts?(x)'],
};
