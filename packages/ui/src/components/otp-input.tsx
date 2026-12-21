import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useTranslations } from 'use-intl';
import { GlassView } from '../glass/glass-view';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  /** Called once all digits are in. The server checks the code; nothing is checked here. */
  onComplete?: (code: string) => void;
  length?: number;
  autoFocus?: boolean;
  testID?: string;
}

const onlyDigits = (text: string, length: number): string =>
  text.replace(/\D/g, '').slice(0, length);

/**
 * One-time code boxes (prototype verify screen: 74 × 82, 22 radius). A single
 * hidden input takes the code so iOS one-time-code and Android SMS autofill
 * fill every box at once; boxes pop in as digits arrive.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = 4,
  autoFocus = false,
  testID,
}: OtpInputProps) {
  const t = useTranslations();
  const { colors, c } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const completed = useRef('');

  useEffect(() => {
    if (value.length === length && completed.current !== value) {
      completed.current = value;
      onComplete?.(value);
    }
    if (value.length < length) completed.current = '';
  }, [value, length, onComplete]);

  return (
    <Pressable
      onPress={() => input.current?.focus()}
      accessible={false}
      style={styles.row}
      testID={testID}
    >
      <TextInput
        ref={input}
        value={value}
        onChangeText={(text) => onChange(onlyDigits(text, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus={autoFocus}
        accessibilityLabel={t('field.otpLabel')}
        caretHidden
        style={styles.hidden}
      />
      {Array.from({ length }, (_, index) => {
        const digit = value[index] ?? '';
        const active = focused && index === Math.min(value.length, length - 1);
        const ring =
          digit || active
            ? `inset 0 0 0 2px ${colors.primary}, ${c['card-shadow']}`
            : c['card-shadow'];
        return (
          <View
            key={index}
            style={styles.cell}
            accessibilityLabel={t('field.otpDigit', { index: index + 1, total: length })}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            <GlassView level="card" style={[styles.box, { boxShadow: ring }]}>
              {digit ? (
                <Animated.View
                  entering={FadeInDown.duration(220).reduceMotion(ReduceMotion.System)}
                  style={styles.center}
                >
                  <Text variant="title" tabular align="center" style={styles.digit}>
                    {digit}
                  </Text>
                </Animated.View>
              ) : null}
            </GlassView>
          </View>
        );
      })}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  cell: { flex: 1, maxWidth: 74 },
  box: { height: 82, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 32, lineHeight: 38 },
});
