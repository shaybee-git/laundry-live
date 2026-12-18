import { useCatalog } from '@dhulai/api-client';
import { getMockOptions, resetMockState, setMockOptions } from '@dhulai/mocks';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { env } from '@/lib/env';
import { TokenSection } from './token-section';

const LATENCY = [
  { label: 'Fast', min: 0, max: 50 },
  { label: 'Normal', min: 250, max: 650 },
  { label: 'Slow 3G', min: 1500, max: 3000 },
] as const;
const FAILURES = [0, 0.2, 1] as const;

function Choice({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      onPress={onPress}
      className={`min-h-11 justify-center rounded-chip px-3 ${on ? 'bg-primary' : 'bg-soft'}`}
    >
      <Text className={`font-display-semibold text-label ${on ? 'text-on-primary' : 'text-ink'}`}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Development only: shows whether the in-app mock API answers, and changes its
 * latency and failure rate to try loading and error states (Phase 3, task 1).
 */
export function MockApiPanel() {
  const catalog = useCatalog();
  const queryClient = useQueryClient();
  const [options, setOptions] = useState(getMockOptions);
  if (!env.useMocks) return null;

  const update = (next: Parameters<typeof setMockOptions>[0]) => {
    setMockOptions(next);
    setOptions(getMockOptions());
  };
  const status = catalog.isPending
    ? 'Loading…'
    : catalog.isError
      ? `Error: ${catalog.error.message}`
      : `OK · ${catalog.data.items.length} items, ${catalog.data.services.length} services`;

  return (
    <TokenSection title="Mock API">
      <Text className="font-body text-body text-ink">{status}</Text>
      <Text className="font-body-medium text-caption text-muted">Latency</Text>
      <View className="flex-row flex-wrap gap-2">
        {LATENCY.map((l) => (
          <Choice
            key={l.label}
            label={l.label}
            on={options.latency.min === l.min}
            onPress={() => update({ latency: { min: l.min, max: l.max } })}
          />
        ))}
      </View>
      <Text className="font-body-medium text-caption text-muted">Failures</Text>
      <View className="flex-row flex-wrap gap-2">
        {FAILURES.map((rate) => (
          <Choice
            key={rate}
            label={`${Math.round(rate * 100)}%`}
            on={options.failureRate === rate}
            onPress={() => update({ failureRate: rate })}
          />
        ))}
        <Choice
          label="Reset data"
          on={false}
          onPress={() => {
            resetMockState();
            void queryClient.invalidateQueries();
          }}
        />
      </View>
    </TokenSection>
  );
}
