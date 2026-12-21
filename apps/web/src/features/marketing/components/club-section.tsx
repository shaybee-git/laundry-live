import { Icon } from '@dhulai/ui-web';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { Reveal } from './reveal';

export async function ClubSection() {
  const t = await getTranslations('web.club');
  return (
    <Reveal
      id="club"
      labelledBy="club-title"
      className="scroll-mt-24 px-5 pt-10 pb-[90px] md:px-14"
    >
      <div className="flex flex-col items-start justify-between gap-10 rounded-[40px] bg-[#9DB8FF] p-8 text-[#172554] md:flex-row md:items-center md:p-14">
        <div className="flex max-w-[560px] flex-col gap-3.5">
          <span className="flex items-center gap-2 font-bold">
            <Icon name="crown" />
            {t('badge')}
          </span>
          <h2
            id="club-title"
            className="m-0 font-display text-[32px] leading-[1.1] font-bold md:text-[44px]"
          >
            {t('title')}
          </h2>
        </div>
        <Link
          href={ROUTES.account}
          className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-display font-semibold text-white"
        >
          {t('join')}
        </Link>
      </div>
    </Reveal>
  );
}
