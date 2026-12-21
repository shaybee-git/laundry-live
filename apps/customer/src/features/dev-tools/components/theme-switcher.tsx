import { SegmentedControl } from '@dhulai/ui';
import { type ThemePreference, useTheme } from '@/providers/theme-provider';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

/** Light / Dark / System picker (the kit's glass segmented control). */
export function ThemeSwitcher() {
  const { preference, setPreference } = useTheme();
  return (
    <SegmentedControl
      accessibilityLabel="Appearance"
      options={OPTIONS}
      value={preference}
      onChange={setPreference}
    />
  );
}
