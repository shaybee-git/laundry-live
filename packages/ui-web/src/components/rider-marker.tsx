'use client';

import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';

/** Rider on the map: navy disc with a bike, white ring and a pulse. */
export function RiderMarker() {
  const t = useTranslations();
  return (
    <span
      role="img"
      aria-label={t('rider.label')}
      className="relative flex size-[84px] items-center justify-center"
    >
      <span
        aria-hidden="true"
        className="motion-loop absolute inset-0 animate-dh-ping rounded-full bg-(--dh-c-rider-pulse)"
      />
      <span className="relative flex size-12 items-center justify-center rounded-full bg-(--dh-c-rider-fill) text-(--dh-c-rider-ink) shadow-[0_0_0_5px_var(--dh-c-rider-ring),0_10px_24px_rgba(0,0,0,0.25)]">
        <Icon name="bike" />
      </span>
    </span>
  );
}
