// Lets Node run the mocks' TypeScript source directly (Node 24 strips types):
// source imports leave out ".ts", so try it when a relative import fails.
import { register } from 'node:module';

register(
  'data:text/javascript,' +
    encodeURIComponent(`
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (error) {
    if ((specifier.startsWith('.') || specifier.startsWith('/')) && !/\\.[cm]?[jt]s$/.test(specifier)) {
      for (const suffix of ['.ts', '/index.ts']) {
        try { return await next(specifier + suffix, context); } catch {}
      }
    }
    throw error;
  }
}`),
);
