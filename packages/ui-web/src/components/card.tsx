import { type CSSProperties, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface CardProps {
  children?: ReactNode;
  /** Blue ring for the chosen option in a list of cards (prototype `.sel`). */
  selected?: boolean;
  className?: string;
  style?: CSSProperties;
  testID?: string;
}

/** Glass card: blur, white fill, light rim and a brighter top edge. */
export function Card({ children, selected = false, className, style, testID }: CardProps) {
  return (
    <div
      data-testid={testID}
      style={style}
      className={cn(
        'glass-card rounded-card border bg-card p-4',
        selected
          ? 'border-transparent shadow-[inset_0_0_0_2px_var(--dh-primary),0_10px_30px_rgba(23,37,84,0.18)] dark:shadow-[inset_0_0_0_2px_#7FA8FF,0_10px_30px_rgba(0,0,0,0.3)]'
          : 'border-rim shadow-(--dh-c-card-shadow)',
        className,
      )}
    >
      {children}
    </div>
  );
}
