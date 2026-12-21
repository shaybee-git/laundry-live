import { createConfig } from '@dhulai/config/eslint';
import nextVitals from 'eslint-config-next/core-web-vitals';

// eslint-config-next brings the React, React Hooks, a11y and Next.js rules. It
// also registers its own copy of the @typescript-eslint plugin and parser; the
// shared config already sets both (with type information), so those are removed.
const nextConfigs = nextVitals.map((config) => {
  let next = config;
  if (next.plugins?.['@typescript-eslint']) {
    const { '@typescript-eslint': _plugin, ...plugins } = next.plugins;
    next = { ...next, plugins };
  }
  if (next.languageOptions?.parser) {
    const { parser: _parser, ...languageOptions } = next.languageOptions;
    next = { ...next, languageOptions };
  }
  return next;
});

export default createConfig({
  tsconfigRootDir: import.meta.dirname,
  env: 'browser',
  boundaries: { routesDir: 'src/app', srcDir: 'src' },
  extra: nextConfigs,
});
