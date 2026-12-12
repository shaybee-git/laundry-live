'use client';

import { type ThemePreference, useTheme } from '@/providers/theme-provider';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

/** Light / Dark / System picker. Phase 2 replaces it with the glass SegmentedControl. */
export function ThemeSwitcher() {
  const { preference, setPreference } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="flex gap-2 rounded-input bg-soft p-1">
      {OPTIONS.map((option) => {
        const selected = option.value === preference;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setPreference(option.value)}
            className={`min-h-11 flex-1 rounded-chip font-display text-label transition-colors ${
              selected ? 'bg-primary text-on-primary' : 'text-ink hover:bg-tint-1'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
