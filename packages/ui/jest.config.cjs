/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // Reanimated 4's Jest setup: it swaps a few native modules for their web versions.
  resolver: '<rootDir>/jest/resolver.cjs',
  // Those web versions import two react-native-web style helpers that only run
  // on web; a stub keeps react-native-web out of a native-only package.
  moduleNameMapper: {
    '^react-native-web/dist/cjs/exports/StyleSheet/(compiler/createReactDOMStyle|preprocess)\\.js$':
      '<rootDir>/jest/react-native-web-style.cjs',
  },
  setupFiles: ['./jest.setup.ts'],
  // pnpm keeps packages under node_modules/.pnpm/<name>@<version>/node_modules/<name>.
  transformIgnorePatterns: [
    'node_modules/(?!(?:\\.pnpm/)?((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@shopify/.*|react-native-svg|nitro-core|use-intl|intl-messageformat|@formatjs(\\+|/).*|@dhulai(\\+|/).*))',
  ],
  testMatch: ['<rootDir>/src/**/*.test.ts?(x)'],
};
