import { SiteFooter, SiteHeader, SmoothScroll } from '@/features/marketing';
import { CustomerDataProvider } from '@/providers/customer-data-provider';

export default function MarketingLayout({ children }: LayoutProps<'/'>) {
  return (
    <CustomerDataProvider>
      <SmoothScroll>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </SmoothScroll>
    </CustomerDataProvider>
  );
}
