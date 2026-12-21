import { createConfig } from '@dhulai/config/eslint';

// Root files only (tool configs). Each workspace has its own eslint.config.mjs.
export default [
  { ignores: ['apps/**', 'packages/**', 'design/**'] },
  ...createConfig({ tsconfigRootDir: import.meta.dirname }),
];
