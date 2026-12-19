import { Zone } from '@dhulai/contracts';
import { Icon } from '@dhulai/ui-web';
import { getTranslations } from 'next-intl/server';
import { Reveal } from './reveal';

export async function AreasSection() {
  const t = await getTranslations('web.areas');
  return (
    <Reveal
      id="areas"
      labelledBy="areas-title"
      className="scroll-mt-24 px-5 pt-10 pb-[90px] md:px-14"
    >
      <h2
        id="areas-title"
        className="m-0 mb-3 font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]"
      >
        {t('title')}
      </h2>
      <p className="m-0 mb-8 text-[17px] text-muted">{t('body')}</p>
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
        {Zone.options.map((zone) => (
          <li
            key={zone}
            className="flex min-h-11 items-center gap-2 rounded-full bg-tint-1 px-4 font-semibold text-ink"
          >
            <Icon name="pin" size="s" />
            {zone}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
