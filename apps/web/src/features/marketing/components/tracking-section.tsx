import { Icon, RiderMarker, RouteLine, StatusPill } from '@dhulai/ui-web';
import { getTranslations } from 'next-intl/server';
import { MapDrawing } from '@/components/map-drawing';
import { Reveal } from './reveal';

// Route and markers from the prototype's tracking panel (560 × 420 frame).
const ROUTE = [
  [90, 360],
  [90, 300],
  [300, 300],
  [300, 140],
  [460, 140],
] as const;

export async function TrackingSection() {
  const t = await getTranslations('web.tracking');
  return (
    <Reveal
      labelledBy="tracking-title"
      className="grid items-center gap-12 px-5 pt-10 pb-[90px] md:px-14 lg:grid-cols-2"
    >
      <div
        role="img"
        aria-label={t('map')}
        className="relative h-[420px] overflow-hidden rounded-[36px]"
      >
        <MapDrawing />
        {/* Anchored right so narrow screens crop the start of the route, not the home pin. */}
        <div className="absolute top-0 right-0 z-[1] h-[420px] w-[560px]">
          <RouteLine points={ROUTE} width={560} height={420} color="#315CF5" strokeWidth={8} />
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: 300, top: 220 }}
          >
            <RiderMarker />
          </span>
          <span
            className="absolute flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#9DB8FF] text-[#172554] shadow-[0_0_0_4px_#FFFFFF]"
            style={{ left: 460, top: 140 }}
          >
            <Icon name="home" size="s" />
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-[18px]">
        <span className="self-start">
          <StatusPill tone="live" label={t('badge')} />
        </span>
        <h2
          id="tracking-title"
          className="m-0 font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]"
        >
          {t('title')}
        </h2>
        <p className="m-0 text-[17px] text-muted">{t('body')}</p>
      </div>
    </Reveal>
  );
}
