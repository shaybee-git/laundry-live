'use client';

import type { Tracking } from '@dhulai/contracts';
import { Icon, RiderMarker, RouteLine } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { MAP_HEIGHT, MAP_WIDTH, MapDrawing } from '@/components/map-drawing';
import { along } from '@/lib/route-progress';

/**
 * Live tracking map: the prototype's stylised streets, the route and the rider,
 * centred on the route. The route comes in drawing points (900 × 1300) from
 * the API; real maps arrive in Phase 8.
 */
export function LiveMap({ tracking }: { tracking: Tracking }) {
  const t = useTranslations('tracking');
  const route = tracking.route;
  const xs = route.map((p) => p[0]);
  const ys = route.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const { at } = along(route, tracking.progress);
  const end = route[route.length - 1] ?? at;
  return (
    <div
      role="img"
      aria-label={t('route')}
      className="relative h-[360px] overflow-hidden rounded-[28px] md:h-[420px]"
    >
      <div
        className="absolute top-1/2 left-1/2"
        style={{ width: MAP_WIDTH, height: MAP_HEIGHT, transform: `translate(${-cx}px, ${-cy}px)` }}
      >
        <MapDrawing offset={{ x: 0, y: 0 }} />
        <div className="absolute inset-0">
          <RouteLine points={route} width={MAP_WIDTH} height={MAP_HEIGHT} strokeWidth={7} />
        </div>
        <span
          className="absolute flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#9DB8FF] text-[#172554] shadow-[0_0_0_4px_#FFFFFF]"
          style={{ left: end[0], top: end[1] }}
        >
          <Icon name="home" size="s" />
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-1000 ease-linear motion-reduce:transition-none"
          style={{ left: at[0], top: at[1] }}
        >
          <RiderMarker />
        </span>
      </div>
    </div>
  );
}
