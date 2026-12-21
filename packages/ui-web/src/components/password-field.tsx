'use client';

import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';
import { TextField, type TextFieldProps } from './text-field';

export type PasswordFieldProps = Omit<TextFieldProps, 'icon' | 'prefix' | 'trailing' | 'type'> & {
  /** `new` for sign-up and reset (lets the browser suggest a strong one), `current` for sign-in. */
  purpose: 'new' | 'current';
};

/** Text field for passwords, with a 44 px show/hide button. */
export function PasswordField({ purpose, ...field }: PasswordFieldProps) {
  const t = useTranslations();
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...field}
      icon="lock"
      type={shown ? 'text' : 'password'}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      autoComplete={purpose === 'new' ? 'new-password' : 'current-password'}
      maxLength={128}
      trailing={
        <button
          type="button"
          onClick={() => setShown((value) => !value)}
          aria-label={t(shown ? 'field.hidePassword' : 'field.showPassword')}
          aria-pressed={shown}
          className={cn(
            '-me-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full',
            shown ? 'text-primary' : 'text-muted',
          )}
        >
          <Icon name="eye" size="s" />
        </button>
      }
    />
  );
}
