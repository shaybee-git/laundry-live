import type { IconName } from '@dhulai/tokens';
import { Icon } from '@dhulai/ui-web';
import { getTranslations } from 'next-intl/server';
import { Reveal } from './reveal';

const STORES: readonly { key: 'ios' | 'android'; icon: IconName }[] = [
  { key: 'ios', icon: 'phone' },
  { key: 'android', icon: 'phone' },
];

/** Store badges stay "coming soon" until the apps are live in the stores. */
export async function DownloadSection() {
  const t = await getTranslations('web.download');
  return (
    <Reveal
      id="download"
      labelledBy="download-title"
      className="scroll-mt-24 px-5 pt-10 pb-[90px] md:px-14"
    >
      <div className="glass-card border border-rim bg-card flex flex-col gap-6 rounded-[40px] p-8 md:flex-row md:items-center md:justify-between md:p-14">
        <div className="flex max-w-[560px] min-w-0 flex-1 flex-col gap-3">
          <h2
            id="download-title"
            className="m-0 font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]"
          >
            {t('title')}
          </h2>
          <p className="m-0 text-[17px] text-muted">{t('body')}</p>
        </div>
        <ul className="m-0 flex shrink-0 list-none flex-col gap-3 p-0 sm:flex-row">
          {STORES.map((store) => (
            <li
              key={store.key}
              className="flex min-h-16 items-center gap-3 rounded-2xl bg-[#0B1533] px-5 py-2.5 whitespace-nowrap text-white"
            >
              <Icon name={store.icon} />
              <span className="flex flex-col leading-tight">
                <span className="text-[12px] text-[#C7D6FF]">{t(`${store.key}Lead`)}</span>
                <span className="font-display text-[18px] font-bold">{t(store.key)}</span>
                <span className="text-[12px] text-[#C7D6FF]">{t('soon')}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}
