import { type IconName } from '@dhulai/tokens';
import { StyleSheet, View } from 'react-native';
import { Icon } from '../icons/icon';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export type TimelineState = 'done' | 'current' | 'upcoming';

export interface TimelineStep {
  key: string;
  title: string;
  /** Time or detail under the title. */
  detail?: string;
  icon: IconName;
  state: TimelineState;
}

/** Order progress (prototype `.tl`): 30 pt dots joined by a line; done steps are blue, the current one amber. */
export function Timeline({
  steps,
  accessibilityLabel,
}: {
  steps: readonly TimelineStep[];
  accessibilityLabel: string;
}) {
  const { colors, scheme } = useTheme();
  return (
    <View accessibilityLabel={accessibilityLabel} accessibilityRole="list">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        const dot =
          step.state === 'done'
            ? { backgroundColor: '#315CF5', color: '#FFFFFF', ring: undefined }
            : step.state === 'current'
              ? {
                  backgroundColor: colors['warning-bg'],
                  color: colors['warning-fg'],
                  ring:
                    scheme === 'dark'
                      ? '0 0 0 5px rgba(245,158,11,0.12)'
                      : '0 0 0 5px rgba(243,230,204,0.5)',
                }
              : { backgroundColor: colors.soft, color: colors.muted, ring: undefined };
        return (
          <View
            key={step.key}
            style={styles.step}
            accessible
            accessibilityLabel={[step.title, step.detail].filter(Boolean).join(', ')}
          >
            <View style={styles.rail}>
              <View
                style={[styles.dot, { backgroundColor: dot.backgroundColor, boxShadow: dot.ring }]}
              >
                <Icon name={step.icon} size="s" color={dot.color} />
              </View>
              {last ? null : (
                <View
                  style={[
                    styles.line,
                    { backgroundColor: step.state === 'done' ? '#315CF5' : colors.rim },
                  ]}
                />
              )}
            </View>
            <View style={styles.text}>
              <Text variant="body" weight={700} tone={step.state === 'upcoming' ? 'muted' : 'ink'}>
                {step.title}
              </Text>
              {step.detail ? (
                <Text variant="caption" weight={400} tone="muted">
                  {step.detail}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center' },
  dot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  line: { width: 2, flex: 1, minHeight: 16, marginVertical: 4 },
  text: { flex: 1, paddingBottom: 14 },
});
