import { BRAND, STATUS } from './colors';
import { componentCssVariables } from './components';
import { RADIUS, SCREEN_GUTTER } from './shape';
import { MOTION } from './motion';
import { SEMANTIC_COLOR_KEYS, cssVarName, themeCssVariables } from './themes';
import { FONT_FAMILIES, TYPE_SCALE, type TypeRole } from './typography';

const declarations = (vars: Record<string, string>, indent = '  '): string =>
  Object.entries(vars)
    .map(([name, value]) => `${indent}${name}: ${value};`)
    .join('\n');

const kebab = (value: string): string => value.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * Builds the Tailwind 4 stylesheet for the web app: theme variables for light
 * (`:root`) and dark (`.dark`), plus `@theme` entries so utilities such as
 * `bg-field`, `text-ink`, `rounded-card` and `text-heading` exist.
 * Output is committed as `css/theme.css`; a test keeps it in sync.
 */
export function buildThemeCss(): string {
  const semantic = Object.fromEntries(
    SEMANTIC_COLOR_KEYS.map((key) => [`--color-${key}`, `var(${cssVarName(key)})`]),
  );
  const brand = Object.fromEntries(
    Object.entries(BRAND).map(([name, value]) => [`--color-${kebab(name)}`, value]),
  );
  const status = Object.fromEntries(
    Object.entries(STATUS).map(([name, value]) => [`--color-${name}`, value.base]),
  );
  const radius = Object.fromEntries(
    Object.entries(RADIUS).map(([name, value]) => [`--radius-${kebab(name)}`, `${value}px`]),
  );
  const type: Record<string, string> = {};
  for (const [role, style] of Object.entries(TYPE_SCALE) as [
    TypeRole,
    (typeof TYPE_SCALE)[TypeRole],
  ][]) {
    type[`--text-${role}`] = `${style.size}px`;
    type[`--text-${role}--line-height`] = String(style.lineHeight);
    type[`--text-${role}--letter-spacing`] = `${style.letterSpacing}em`;
    type[`--text-${role}--font-weight`] = String(style.weight);
  }
  const fonts = {
    '--font-display': `var(--font-outfit), '${FONT_FAMILIES.display}', ui-rounded, system-ui, sans-serif`,
    '--font-body': `var(--font-inter), '${FONT_FAMILIES.body}', system-ui, sans-serif`,
    '--font-urdu': `var(--font-noto-nastaliq-urdu), '${FONT_FAMILIES.urdu}', serif`,
  };

  return `/* Generated from packages/tokens/src. Do not edit: run \`pnpm --filter @dhulai/tokens generate\`. */

:root {
${declarations({ ...themeCssVariables('light'), ...componentCssVariables('light') })}
  color-scheme: light;
}

.dark {
${declarations({ ...themeCssVariables('dark'), ...componentCssVariables('dark') })}
  color-scheme: dark;
}

@theme inline {
${declarations({ ...semantic, ...fonts })}
}

@theme {
${declarations({
  ...brand,
  ...status,
  ...radius,
  ...type,
  '--spacing-gutter': `${SCREEN_GUTTER}px`,
  '--ease-dh': `cubic-bezier(${MOTION.easeOut.join(', ')})`,
})}
}
`;
}
