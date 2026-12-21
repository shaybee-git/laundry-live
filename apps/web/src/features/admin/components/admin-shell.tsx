'use client';

import { useAdminDashboard, useAdminMe } from '@dhulai/api-client';
import type { IconName } from '@dhulai/tokens';
import { Icon } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, type ReactNode, Suspense, use, useState } from 'react';
import { Logo } from '@/components/logo';
import { ROUTES } from '@/constants/routes';
import { type Access, canOpen } from '../lib/access';

type NavKey =
  | 'overview'
  | 'orders'
  | 'dispatch'
  | 'riders'
  | 'partners'
  | 'catalog'
  | 'finance'
  | 'customers'
  | 'promotions'
  | 'settings'
  | 'audit';

export const ADMIN_NAV: readonly { key: NavKey; href: string; icon: IconName; access: Access }[] = [
  { key: 'overview', href: ROUTES.admin, icon: 'chart', access: null },
  { key: 'orders', href: ROUTES.adminOrders, icon: 'bag', access: 'orders' },
  { key: 'dispatch', href: ROUTES.adminDispatch, icon: 'route', access: 'dispatch' },
  { key: 'riders', href: ROUTES.adminRiders, icon: 'bike', access: 'riders' },
  { key: 'partners', href: ROUTES.adminPartners, icon: 'store', access: 'partners' },
  { key: 'catalog', href: ROUTES.adminCatalog, icon: 'layers', access: 'catalog' },
  { key: 'finance', href: ROUTES.adminFinance, icon: 'wallet', access: 'finance' },
  { key: 'customers', href: ROUTES.adminCustomers, icon: 'users', access: 'customers' },
  { key: 'promotions', href: ROUTES.adminPromotions, icon: 'tag', access: 'promotions' },
  { key: 'settings', href: ROUTES.adminSettings, icon: 'edit', access: 'settings' },
  { key: 'audit', href: ROUTES.adminAudit, icon: 'shield', access: 'main' },
];

const DrawerContext = createContext<() => void>(() => undefined);
/** Opens the sidebar on narrow screens (the top bar's menu button). */
export const useOpenNav = () => use(DrawerContext);

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('web.admin.nav');
  const path = usePathname();
  const me = useAdminMe();
  const pending = useAdminDashboard().data?.applicationsWaiting ?? 0;
  const items = ADMIN_NAV.filter((n) => canOpen(me.data, n.access));
  return (
    <nav
      aria-label={t('label')}
      className="flex h-full flex-col gap-1 bg-[linear-gradient(180deg,#13204A,#0B1533)] px-3.5 py-6 text-[#C7D6FF]"
    >
      <span className="px-2 pb-5">
        <Logo tone="white" size={34} surface="#13204A" />
      </span>
      {items.map((n) => {
        const on = n.href === ROUTES.admin ? path === n.href : path.startsWith(n.href);
        return (
          <Link
            key={n.key}
            href={n.href}
            onClick={onNavigate}
            aria-current={on ? 'page' : undefined}
            className="flex min-h-11 items-center gap-3 rounded-[14px] px-3 text-[14px] font-semibold hover:text-white aria-[current=page]:bg-[rgba(157,184,255,0.16)] aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
          >
            <Icon name={n.icon} size="s" />
            <span className="flex-1">{t(n.key)}</span>
            {n.key === 'riders' && pending > 0 ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1.5 text-[11px] font-bold text-white">
                {pending}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/** Admin web frame (prototype `wside`): 240 px navy sidebar, a drawer on narrow screens. */
export function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations('web.admin.nav');
  const [open, setOpen] = useState(false);
  return (
    <DrawerContext value={() => setOpen(true)}>
      <div className="flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-[240px] shrink-0 overflow-y-auto lg:block">
          <Suspense fallback={<div className="h-full bg-[#13204A]" />}>
            <Sidebar />
          </Suspense>
        </aside>
        {open ? (
          <div
            className="fixed inset-0 z-40 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t('label')}
          >
            <button
              type="button"
              aria-label={t('close')}
              className="absolute inset-0 bg-[#0B1533]/50"
              onClick={() => setOpen(false)}
            />
            <div className="relative h-full w-[260px] overflow-y-auto">
              <Suspense fallback={<div className="h-full bg-[#13204A]" />}>
                <Sidebar onNavigate={() => setOpen(false)} />
              </Suspense>
            </div>
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </DrawerContext>
  );
}
