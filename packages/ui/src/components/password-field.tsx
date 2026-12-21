import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { useTheme } from '../theme/theme-context';
import { TextField, type TextFieldProps } from './text-field';

export type PasswordFieldProps = Omit<
  TextFieldProps,
  'icon' | 'prefix' | 'trailing' | 'secureTextEntry' | 'keyboardType'
> & {
  /** `new` for sign-up and reset (lets the OS suggest a strong one), `current` for sign-in. */
  purpose: 'new' | 'current';
};

/** Text field for passwords, with a 44 pt show/hide button. */
export function PasswordField({ purpose, ...field }: PasswordFieldProps) {
  const t = useTranslations();
  const { colors } = useTheme();
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...field}
      icon="lock"
      secureTextEntry={!shown}
      autoCapitalize="none"
      autoCorrect={false}
      textContentType={purpose === 'new' ? 'newPassword' : 'password'}
      autoComplete={purpose === 'new' ? 'new-password' : 'current-password'}
      maxLength={128}
      trailing={
        <Pressable
          onPress={() => setShown((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={t(shown ? 'field.hidePassword' : 'field.showPassword')}
          hitSlop={8}
          style={styles.toggle}
        >
          <Icon name="eye" size="s" color={shown ? colors.primary : colors.muted} />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginEnd: -10 },
});
