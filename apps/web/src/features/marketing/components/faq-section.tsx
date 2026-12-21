'use client';

import { useFaqs } from '@dhulai/api-client';
import { Icon, Skeleton } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';

/** Questions from the help API (the same list the apps show). */
export function FaqSection() {
  const t = useTranslations('web.faq');
  const faqs = useFaqs();
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-24 px-5 pt-10 pb-[90px] md:px-14"
    >
      <h2
        id="faq-title"
        className="m-0 mb-8 text-center font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]"
      >
        {t('title')}
      </h2>
      <div className="mx-auto flex w-full max-w-[820px] flex-col gap-3">
        {faqs.data
          ? faqs.data.items.map((faq) => (
              <details
                key={faq.id}
                className="group glass-card border border-rim bg-card rounded-3xl px-6 py-4"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-[17px] font-semibold text-ink">
                  {faq.question}
                  <span className="transition-transform group-open:rotate-180">
                    <Icon name="down" size="s" />
                  </span>
                </summary>
                <p className="m-0 pt-2 text-muted">{faq.answer}</p>
              </details>
            ))
          : [0, 1, 2].map((i) => <Skeleton key={i} height={64} radius={24} />)}
      </div>
    </section>
  );
}
