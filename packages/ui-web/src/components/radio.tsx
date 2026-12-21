export interface RadioProps {
  selected: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
  testID?: string;
}

/** 22 px radio: the rim thickens into a blue ring when chosen. Hit area is 44 px. */
export function Radio({ selected, onPress, accessibilityLabel, testID }: RadioProps) {
  return (
    <button
      type="button"
      role="radio"
      data-testid={testID}
      aria-checked={selected}
      aria-label={accessibilityLabel}
      onClick={onPress}
      className="group -m-[11px] inline-flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span
        aria-hidden="true"
        className={
          selected
            ? 'size-[22px] rounded-full shadow-[inset_0_0_0_7px_var(--dh-primary)] transition-shadow duration-300 ease-spring'
            : 'size-[22px] rounded-full shadow-[inset_0_0_0_2px_var(--dh-c-radio-rim)] transition-shadow duration-300 ease-spring'
        }
      />
    </button>
  );
}
