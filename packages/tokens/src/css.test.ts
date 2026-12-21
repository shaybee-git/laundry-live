import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildThemeCss } from './css';

describe('buildThemeCss', () => {
  it('matches the committed css/theme.css (run `pnpm generate` after changing tokens)', () => {
    const committed = readFileSync(
      fileURLToPath(new URL('../css/theme.css', import.meta.url)),
      'utf8',
    );
    expect(committed).toBe(buildThemeCss());
  });

  it('defines light variables on :root and dark variables on .dark', () => {
    const css = buildThemeCss();
    expect(css).toMatch(/:root \{[^}]*--dh-field: #EAF1FF;/);
    expect(css).toMatch(/\.dark \{[^}]*--dh-field: #0B1533;/);
  });
});
