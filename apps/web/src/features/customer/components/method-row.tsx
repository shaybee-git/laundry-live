'use client';

import type { PaymentMethod } from '@dhulai/contracts';
import { Icon, Text } from '@dhulai/ui-web';

const ICON = {
  card: 'card',
  wallet: 'wallet',
  jazzcash: 'wallet',
  easypaisa: 'wallet',
  apple_pay: 'phone',
  google_pay: 'phone',
  cod: 'cash',
} as const;

/** Phone wallets need their native SDKs, so the website offers the other methods. */
export const WEB_METHODS = (m: PaymentMethod) => m.kind !== 'apple_pay' && m.kind !== 'google_pay';

/** One way to pay (prototype `payment` rows). A radio when `onPress` is given. */
export function MethodRow({
  method,
  detail,
  selected,
  onPress,
}: {
  method: PaymentMethod;
  detail: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const card = method.kind === 'card';
  const body = (
    <>
      <span
        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${card ? 'bg-[#172554] text-white' : 'bg-soft text-primary'}`}
      >
        {card ? (
          <span className="text-[11px] font-extrabold">{method.brand ?? 'CARD'}</span>
        ) : (
          <Icon name={ICON[method.kind]} />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <Text weight={700}>{method.label}</Text>
        <Text variant="caption" tone="muted">
          {detail}
        </Text>
      </span>
    </>
  );
  const shell = `flex min-h-[74px] w-full items-center gap-3 rounded-[22px] border border-rim bg-card px-4 text-start ${selected ? 'shadow-[inset_0_0_0_2px_var(--dh-primary)]' : ''}`;
  if (!onPress) return <div className={shell}>{body}</div>;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onPress}
      className={shell}
      data-testid={`method-${method.kind}`}
    >
      {body}
      <span
        aria-hidden="true"
        className={`size-[22px] shrink-0 rounded-full ${selected ? 'shadow-[inset_0_0_0_7px_var(--dh-primary)]' : 'shadow-[inset_0_0_0_2px_var(--dh-c-radio-rim)]'}`}
      />
    </button>
  );
}
