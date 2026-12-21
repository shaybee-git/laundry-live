import { GlassView, PressableScale, Text, useTheme } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const APPLE =
  'M16.4 12.6c0-2.5 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.2 1-4.1 2.5-1.8 3-.5 7.5 1.2 10 .8 1.2 1.8 2.6 3.1 2.5 1.3 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.5.9-1.4 1.3-2.7 1.3-2.8 0 0-2.3-.9-2.3-3.1zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z';

/** Secondary glass button with the Apple or Google mark (prototype sign-in). */
export function SocialButton({
  provider,
  title,
  onPress,
}: {
  provider: 'apple' | 'google';
  title: string;
  onPress: () => void;
}) {
  const { colors, c } = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
      <GlassView
        level="control"
        fill={c['control-fill']}
        style={[styles.button, { boxShadow: c['control-shadow'] }]}
      >
        <View style={styles.content}>
          {provider === 'apple' ? (
            <Svg viewBox="0 0 24 24" width={20} height={20}>
              <Path fill={colors.ink} d={APPLE} />
            </Svg>
          ) : (
            <Text weight={800} tone="#315CF5" style={styles.g}>
              G
            </Text>
          )}
          <Text variant="label" style={styles.label}>
            {title}
          </Text>
        </View>
      </GlassView>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { height: 56, borderRadius: 20, paddingHorizontal: 22, justifyContent: 'center' },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  g: { fontSize: 18, lineHeight: 22 },
  label: { fontSize: 16, lineHeight: 20 },
});
