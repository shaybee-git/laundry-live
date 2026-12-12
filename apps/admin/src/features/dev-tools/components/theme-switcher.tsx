import { Pressable, Text, View } from 'react-native';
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
    <View accessibilityRole="radiogroup" className="flex-row gap-2 rounded-input bg-soft p-1">
      {OPTIONS.map((option) => {
        const selected = option.value === preference;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => setPreference(option.value)}
            className={`min-h-11 flex-1 items-center justify-center rounded-chip ${selected ? 'bg-primary' : ''}`}
          >
            <Text
              className={`font-display-semibold text-label ${selected ? 'text-on-primary' : 'text-ink'}`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
