import { BRAND, SEMANTIC_COLOR_KEYS, THEMES } from '@dhulai/tokens';

function Swatch({ name, color, value }: { name: string; color: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="h-14 rounded-input border border-rim" style={{ background: color }} />
      <span className="truncate text-caption text-ink">{name}</span>
      <span className="truncate text-caption font-normal text-muted">{value}</span>
    </div>
  );
}

export function BrandSwatches() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-7">
      {Object.entries(BRAND).map(([name, value]) => (
        <Swatch key={name} name={name} color={value} value={value} />
      ))}
    </div>
  );
}

/** Theme colours read the live `--dh-*` variables, so they change with the theme. */
export function ThemeSwatches() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {SEMANTIC_COLOR_KEYS.map((key) => (
        <Swatch
          key={key}
          name={key}
          color={`var(--dh-${key})`}
          value={`${THEMES.light[key]} / ${THEMES.dark[key]}`}
        />
      ))}
    </div>
  );
}
