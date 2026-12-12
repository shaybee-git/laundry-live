import { createConfig } from '@dhulai/config/eslint';

export default createConfig({ tsconfigRootDir: import.meta.dirname, env: 'node' });
