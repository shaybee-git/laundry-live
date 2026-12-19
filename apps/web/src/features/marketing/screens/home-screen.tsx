import { Zone } from '@dhulai/contracts';
import { getTranslations } from 'next-intl/server';
import { env } from '@/lib/env';
import { AreasSection } from '../components/areas-section';
import { ClubSection } from '../components/club-section';
import { DownloadSection } from '../components/download-section';
import { FaqSection } from '../components/faq-section';
import { Hero } from '../components/hero';
import { HowSection } from '../components/how-section';
import { ServicesSection } from '../components/services-section';
import { TrackingSection } from '../components/tracking-section';

/** Landing page (prototype `w-land`) plus the sections the brief adds. */
export async function HomeScreen() {
  const t = await getTranslations('web.meta');
  // Only facts the business has confirmed: no phone, street address or hours yet.
  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': 'DryCleaningOrLaundry',
    name: 'Dhulai',
    description: t('description'),
    url: env.SITE_URL,
    image: new URL('/opengraph-image.png', env.SITE_URL).toString(),
    address: { '@type': 'PostalAddress', addressLocality: 'Lahore', addressCountry: 'PK' },
    areaServed: Zone.options.map((zone) => ({ '@type': 'Place', name: `${zone}, Lahore` })),
    currenciesAccepted: 'PKR',
  };
  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped cannot close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, '\\u003c') }}
      />
      <div className="mx-auto max-w-7xl">
        <Hero />
        <ServicesSection />
        <HowSection />
        <TrackingSection />
        <ClubSection />
        <DownloadSection />
        <FaqSection />
        <AreasSection />
      </div>
    </>
  );
}
