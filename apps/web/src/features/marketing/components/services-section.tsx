import type { IconName } from '@dhulai/tokens';
import { Icon } from '@dhulai/ui-web';
import { getTranslations } from 'next-intl/server';
import { Reveal } from './reveal';

const CARDS: readonly {
  icon: IconName;
  title: 'laundry' | 'dry' | 'iron';
  bg: string;
  fg: string;
}[] = [
  { icon: 'wash', title: 'laundry', bg: '#315CF5', fg: '#FFFFFF' },
  { icon: 'hanger', title: 'dry', bg: '#DCE6FF', fg: '#111C44' },
  { icon: 'iron', title: 'iron', bg: '#9DB8FF', fg: '#172554' },
];

export async function ServicesSection() {
  const t = await getTranslations('web.services');
  return (
    <Reveal
      id="services"
      labelledBy="services-title"
      className="scroll-mt-24 px-5 pt-10 pb-[90px] md:px-14"
    >
      <h2
        id="services-title"
        className="m-0 mb-8 max-w-[620px] font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]"
      >
        {t('title')}
      </h2>
      <div className="grid gap-5 md:grid-cols-3">
        {CARDS.map((card) => (
          <article
            key={card.title}
            className="flex min-h-[270px] flex-col gap-3.5 rounded-[32px] p-[30px]"
            style={{ background: card.bg, color: card.fg }}
          >
            <span className="flex size-[60px] items-center justify-center rounded-[18px] bg-white/[0.18]">
              <Icon name={card.icon} size="l" />
            </span>
            <h3 className="m-0 font-display text-[28px] font-bold">{t(card.title)}</h3>
            <p className="m-0 opacity-85">{t(`${card.title}Body`)}</p>
          </article>
        ))}
      </div>
    </Reveal>
  );
}
