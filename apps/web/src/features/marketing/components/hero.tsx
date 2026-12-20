'use client';

import { useGSAP } from '@gsap/react';
import { Button, Icon, ShirtOrbit, StatusPill } from '@dhulai/ui-web';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { ROUTES } from '@/constants/routes';
import { PriceCalculator } from './price-calculator';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Prototype landing hero: copy on the left, gradient art with the price card. */
export function Hero() {
  const t = useTranslations('web.hero');
  const router = useRouter();
  const art = useRef<HTMLDivElement>(null);
  const shirt = useRef<HTMLDivElement>(null);

  // Shirt drifts gently on scroll (kept small so it stays clear of the card). Still under Reduce Motion.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(shirt.current, {
          y: 36,
          ease: 'none',
          scrollTrigger: { trigger: art.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: art },
  );

  const [first, second] = t('title').split('\n');

  return (
    <section className="grid items-center gap-12 px-5 pt-10 pb-20 md:px-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="flex flex-col gap-6">
        <span className="self-start">
          <StatusPill tone="info" label={t('badge')} />
        </span>
        <h1 className="m-0 font-display text-[44px] leading-[1.02] font-bold tracking-[-0.03em] text-ink sm:text-[56px] lg:text-[72px]">
          {first}
          <br />
          {second}
        </h1>
        <p className="m-0 max-w-[480px] text-[19px] text-muted">{t('body')}</p>
        <div className="flex flex-wrap gap-4">
          <Button title={t('book')} trailingIcon="chev" onPress={() => router.push(ROUTES.app)} />
          <Button title={t('app')} variant="secondary" onPress={() => router.push('/#download')} />
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-4 p-0 text-caption text-muted">
          {(['perk1', 'perk2', 'perk3'] as const).map((key) => (
            <li key={key} className="flex items-center gap-1">
              <Icon name="check" size="s" />
              {t(key)}
            </li>
          ))}
        </ul>
      </div>

      <div
        ref={art}
        className="@container relative overflow-hidden rounded-[40px] bg-[linear-gradient(150deg,#3D6BFF,#0E1A3D)] p-4 pt-20 sm:p-6 sm:pt-20"
      >
        <span className="absolute top-10 left-10 font-display text-[15px] font-semibold text-[#C7D6FF]">
          {t('artTitle')}
        </span>
        {/* The shirt has its own space beside (wide) or above (narrow) the card, never under it. */}
        <div className="flex flex-col items-center gap-4 @min-[600px]:flex-row @min-[600px]:items-center">
          <div className="pointer-events-none flex w-full flex-1 justify-center opacity-90">
            <div
              ref={shirt}
              className="w-full max-w-[260px] @min-[600px]:max-w-[320px] [&_svg]:h-auto [&_svg]:w-full"
            >
              <ShirtOrbit width={320} />
            </div>
          </div>
          <div className="relative z-[1] w-full shrink-0 rounded-3xl bg-white p-4 text-[#111C44] shadow-[0_20px_50px_rgba(14,26,61,0.35)] @min-[600px]:max-w-[340px] dark:bg-[#111A33] dark:text-white">
            <PriceCalculator />
          </div>
        </div>
      </div>
    </section>
  );
}
