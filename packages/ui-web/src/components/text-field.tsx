'use client';

import { type IconName } from '@dhulai/tokens';
import { type InputHTMLAttributes, type ReactNode, useId } from 'react';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';

export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'className' | 'style' | 'prefix'
> {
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

/** Labelled glass input, 56 px, with a blue focus ring. */
export function TextField({ label, icon, prefix, error, trailing, id, ...input }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-body text-caption font-semibold text-muted">
        {label}
      </label>
      <div
        className={cn(
          'glass-control flex h-14 items-center gap-2.5 rounded-[18px] bg-(--dh-c-input-fill) px-4 transition-shadow duration-250',
          error
            ? 'shadow-[inset_0_0_0_2px_var(--dh-danger-fg)]'
            : 'shadow-(--dh-c-input-shadow) focus-within:shadow-(--dh-c-input-focus-shadow)',
        )}
      >
        {icon ? <Icon name={icon} size="s" color="var(--dh-muted)" /> : null}
        {prefix ? (
          <span className="font-body text-base font-bold tabular-nums text-ink">{prefix}</span>
        ) : null}
        <input
          {...input}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent font-body text-base text-ink caret-primary outline-none placeholder:text-muted"
        />
        {trailing}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="font-body text-caption text-danger-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
