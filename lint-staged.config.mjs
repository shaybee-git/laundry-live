/** Runs on staged files before every commit. Type errors are caught by `pnpm typecheck` in CI. */
export default {
  '*.{ts,tsx,js,mjs,cjs}': ['eslint --fix --no-warn-ignored', 'prettier --write'],
  '*.{json,md,yml,yaml,css}': ['prettier --write'],
};
