import { Icon } from '@dhulai/ui-web';
import { getTranslations } from 'next-intl/server';
import { PartnerEnquiryForm } from '../components/partner-enquiry-form';

/** "Ride with Dhulai": rider info and the laundry partner enquiry. */
export async function PartnersScreen() {
  const t = await getTranslations('web.partners');
  const steps = ['riderStep1', 'riderStep2', 'riderStep3'] as const;
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 pt-10 pb-24 md:px-14">
      <header className="flex max-w-[720px] flex-col gap-4">
        <h1 className="m-0 font-display text-[40px] leading-[1.05] font-bold tracking-[-0.02em] text-ink md:text-[56px]">
          {t('title')}
        </h1>
        <p className="m-0 text-[19px] text-muted">{t('body')}</p>
      </header>
      <div className="grid gap-8 lg:grid-cols-2">
        <section
          aria-labelledby="rider-title"
          className="flex flex-col gap-5 self-start rounded-[32px] bg-[#315CF5] p-8 text-white"
        >
          <span className="flex size-[60px] items-center justify-center rounded-[18px] bg-white/[0.18]">
            <Icon name="bike" size="l" />
          </span>
          <h2 id="rider-title" className="m-0 font-display text-[28px] font-bold">
            {t('riderTitle')}
          </h2>
          <p className="m-0">{t('riderBody')}</p>
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {steps.map((step, i) => (
              <li key={step} className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 font-bold">
                  {i + 1}
                </span>
                {t(step)}
              </li>
            ))}
          </ol>
          <span className="inline-flex h-[26px] items-center self-start rounded-pill bg-white px-2.5 text-[12px] font-semibold text-[#315CF5]">
            {t('riderCta')}
          </span>
        </section>
        <section aria-labelledby="laundry-title" className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <h2 id="laundry-title" className="m-0 font-display text-[28px] font-bold text-ink">
              {t('laundryTitle')}
            </h2>
            <p className="m-0 text-muted">{t('laundryBody')}</p>
          </div>
          <PartnerEnquiryForm />
        </section>
      </div>
    </div>
  );
}
