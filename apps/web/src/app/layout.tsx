import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { Inter, Noto_Nastaliq_Urdu, Outfit } from 'next/font/google';
import { env } from '@/lib/env';
import { ThemeProvider } from '@/providers/theme-provider';
import { ThemeScript } from '@/providers/theme-script';
import './globals.css';

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});
const inter = Inter({ variable: '--font-inter', subsets: ['latin'] });
const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  variable: '--font-noto-nastaliq-urdu',
  subsets: ['arabic'],
  weight: ['400', '700'],
});

// Copy from the prototype's website hero.
export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: 'Dhulai',
  description:
    'Laundry, dry cleaning and ironing, picked up from your door and back on the slot you choose. Priced per piece, tracked live.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${inter.variable} ${notoNastaliqUrdu.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <NextIntlClientProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
