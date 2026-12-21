import { type IconName, NATIVE_FONT_FACES } from '@dhulai/tokens';
import { type ReactNode, useId, useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { GlassView } from '../glass/glass-view';
import { Icon } from '../icons/icon';
import { useLocale } from '../i18n/locale-context';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export interface TextFieldProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  label: string;
  /** Icon at the start of the field. */
  icon?: IconName;
  /** Fixed text before the value, e.g. "+92" for mobile numbers. */
  prefix?: string;
  /** Error under the field; also turns the rim red and is announced. */
  error?: string;
  /** A control at the end of the field, e.g. show/hide password. */
  trailing?: ReactNode;
}

/** Labelled glass input, 56 pt tall (prototype `.fld` / `.inp`). */
export function TextField({
  label,
  icon,
  prefix,
  error,
  trailing,
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const { colors, c } = useTheme();
  const { direction } = useLocale();
  const [focused, setFocused] = useState(false);
  const labelId = useId();

  const rim = error
    ? `inset 0 0 0 2px ${colors['danger-fg']}`
    : focused
      ? c['input-focus-shadow']
      : c['input-shadow'];

  return (
    <View style={styles.field}>
      <Text nativeID={labelId} variant="caption" weight={600} tone="muted">
        {label}
      </Text>
      <GlassView level="control" fill={c['input-fill']} style={[styles.input, { boxShadow: rim }]}>
        {icon ? <Icon name={icon} size="s" color={colors.muted} /> : null}
        {prefix ? (
          <Text variant="body" weight={700} tabular style={styles.prefix}>
            {prefix}
          </Text>
        ) : null}
        <TextInput
          {...input}
          accessibilityLabel={label}
          accessibilityLabelledBy={labelId}
          aria-invalid={error ? true : undefined}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          style={[
            styles.text,
            { color: colors.ink, textAlign: direction === 'rtl' ? 'right' : 'left' },
          ]}
        />
        {trailing}
      </GlassView>
      {error ? (
        <Text
          variant="caption"
          tone={colors['danger-fg']}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: {
    height: 56,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  prefix: { fontSize: 16, lineHeight: 20 },
  text: { flex: 1, height: '100%', fontSize: 16, fontFamily: NATIVE_FONT_FACES.body[400] },
});
