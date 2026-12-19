import type { IconName } from '@dhulai/tokens';
import { Icon } from '@dhulai/ui-web';
import { getTranslations } from 'next-intl/server';
import { Reveal } from './reveal';

const STEPS: readonly { key: 'step1' | 'step2' | 'step3' | 'step4'; icon: IconName }[] = [
  { key: 'step1', icon: 'cal' },
  { key: 'step2', icon: 'bike' },
  { key: 'step3', icon: 'wash' },
  { key: 'step4', icon: 'home' },
];

export async function HowSection() {
  const t = await getTranslations('web.how');
  return (
    <Reveal id="how" labelledBy="how-title" className="scroll-mt-24 px-5 pt-10 pb-[90px] md:px-14">
      <h2
        id="how-title"
        className="m-0 mb-8 font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]"
      >
        {t('title')}
      </h2>
      <ol className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li
            key={step.key}
            className="glass-card border border-rim bg-card flex flex-col gap-3 rounded-[28px] p-6"
          >
            <span className="flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-tint-1 text-primary">
                <Icon name={step.icon} />
              </span>
              <span className="font-display text-[28px] font-bold text-muted">{i + 1}</span>
            </span>
            <h3 className="m-0 font-display text-heading text-ink">{t(step.key)}</h3>
            <p className="m-0 text-muted">{t(`${step.key}Body`)}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
