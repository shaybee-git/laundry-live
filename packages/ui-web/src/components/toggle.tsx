import { Switch } from 'radix-ui';
import { cn } from '../lib/cn';

export interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  /** What the switch controls, e.g. "Order updates". */
  accessibilityLabel: string;
  disabled?: boolean;
  testID?: string;
}

/** On/off switch (prototype `.tog`): 52 × 32 track, knob springs 20 px. */
export function Toggle({
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
  testID,
}: ToggleProps) {
  return (
    <Switch.Root
      data-testid={testID}
      checked={value}
      onCheckedChange={onChange}
      disabled={disabled}
      aria-label={accessibilityLabel}
      className="flex h-8 w-[52px] shrink-0 rounded-pill bg-(--dh-c-toggle-off) p-[3px] transition-colors duration-300 data-[state=checked]:bg-(--dh-c-toggle-on) disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Switch.Thumb
        className={cn(
          'block size-[26px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.15)] transition-transform duration-350 ease-spring',
          'data-[state=checked]:translate-x-5 rtl:data-[state=checked]:-translate-x-5',
        )}
      />
    </Switch.Root>
  );
}
