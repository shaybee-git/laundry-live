import { type ReactNode } from 'react';
import { Towels } from '../illustrations/towels';
import { Button } from './button';

export interface EmptyStateProps {
  title: string;
  body?: string;
  /** Art above the title; towels by default. */
  art?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

/** Friendly empty screen: art, title, one line, one action. */
export function EmptyState({ title, body, art, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-3 py-6 text-center">
      {art ?? <Towels width={180} />}
      <h3 className="font-display text-heading text-ink">{title}</h3>
      {body ? <p className="font-body text-body text-muted">{body}</p> : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </div>
  );
}
