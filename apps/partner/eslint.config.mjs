import { createConfig } from '@dhulai/config/eslint';

export default createConfig({
  tsconfigRootDir: import.meta.dirname,
  react: true,
  env: 'react-native',
  boundaries: { routesDir: 'app', srcDir: 'src' },
});
