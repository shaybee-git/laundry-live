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

  // Shirt drifts at 0.18 × scroll, as in the prototype. Still under Reduce Motion.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(shirt.current, {
          y: () => (art.current?.offsetHeight ?? 520) * 0.18,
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
    <section className="grid items-center gap-12 px-5 pt-10 pb-20 md:px-14 lg:grid-cols-[1.1fr_1fr]">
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
        className="relative flex min-h-[560px] flex-col justify-end overflow-hidden rounded-[40px] bg-[linear-gradient(150deg,#3D6BFF,#0E1A3D)] p-4 sm:p-6"
      >
        <span className="absolute top-10 left-10 font-display text-[15px] font-semibold text-[#C7D6FF]">
          {t('artTitle')}
        </span>
        <div
          ref={shirt}
          className="pointer-events-none absolute top-[14%] left-1/2 -translate-x-1/2 opacity-90"
        >
          <ShirtOrbit width={420} />
        </div>
        <div className="relative z-[1] ml-auto w-full max-w-[340px] rounded-3xl bg-white/90 p-4 text-[#111C44] shadow-[0_20px_50px_rgba(14,26,61,0.35)] dark:bg-[#111A33]/90 dark:text-white">
          <PriceCalculator />
        </div>
      </div>
    </section>
  );
}
