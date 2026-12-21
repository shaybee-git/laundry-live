import { getTranslations } from 'next-intl/server';

export type LegalPage = 'privacy' | 'terms' | 'refunds';

const TITLES = { privacy: 'privacyTitle', terms: 'termsTitle', refunds: 'refundsTitle' } as const;
const SECTIONS = {
  privacy: ['s1', 's2', 's3', 's4', 's5'],
  terms: ['s1', 's2', 's3', 's4', 's5', 's6'],
  refunds: ['s1', 's2', 's3', 's4'],
} as const;

/** Privacy, terms and refunds. Draft copy until the owner's review (§5.5). */
export async function LegalScreen({ page }: { page: LegalPage }) {
  const t = await getTranslations('web');
  return (
    <article className="mx-auto flex max-w-[760px] flex-col gap-8 px-5 pt-10 pb-24 md:px-8">
      <header className="flex flex-col gap-3">
        <h1 className="m-0 font-display text-[40px] leading-[1.05] font-bold text-ink md:text-[48px]">
          {t(`meta.${TITLES[page]}`)}
        </h1>
        <p role="note" className="m-0 rounded-2xl bg-tint-1 px-4 py-3 text-caption text-ink">
          {t('legal.draft')}
        </p>
      </header>
      {SECTIONS[page].map((key) => (
        <section key={key} className="flex flex-col gap-2">
          <h2 className="m-0 font-display text-heading text-ink">
            {t(`legal.${page}.${key}.h` as never)}
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-muted">
            {t(`legal.${page}.${key}.b` as never)}
          </p>
        </section>
      ))}
    </article>
  );
}
