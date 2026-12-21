'use client';

import { useAdminMe } from '@dhulai/api-client';
import { EmptyState, Icon, IconButton } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { type CSSProperties, type FormEvent, type ReactNode, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { ROUTES } from '@/constants/routes';
import { LoadingBlocks } from '@/components/query-state';
import { endSession } from '@/lib/session';
import { type Access, canOpen } from '../lib/access';
import { useOpenNav } from './admin-shell';

function ProfileMenu() {
  const t = useTranslations('web.admin.top');
  const tRole = useTranslations('admin.account.role');
  const router = useRouter();
  const me = useAdminMe().data;
  const [open, setOpen] = useState(false);
  const initials = (me?.name ?? '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label={t('profile')}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full bg-[linear-gradient(160deg,#4A72FF,#2448D8)] font-display text-[14px] font-bold text-white"
      >
        {initials}
      </button>
      {open && me ? (
        <div className="absolute end-0 top-13 z-30 flex w-64 flex-col gap-1 rounded-[20px] border border-rim bg-field p-4 shadow-[0_20px_50px_rgba(14,26,61,0.25)]">
          <span className="font-bold text-ink">{me.name}</span>
          <span className="text-caption text-muted">{me.email}</span>
          <span className="text-caption font-semibold text-primary">{tRole(me.role)}</span>
          <button
            type="button"
            onClick={() => {
              endSession('admin');
              router.replace(ROUTES.adminSignIn);
            }}
            className="mt-2 flex min-h-11 items-center gap-2 rounded-xl px-2 font-semibold text-danger-fg hover:bg-soft"
          >
            <Icon name="logout" size="s" />
            {t('signOut')}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** Search goes to Orders with the text, which filters by number, customer or area. */
function Search() {
  const t = useTranslations('web.admin.top');
  const router = useRouter();
  const [q, setQ] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (q.trim()) router.push(`${ROUTES.adminOrders}?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <form
      role="search"
      onSubmit={submit}
      className="hidden h-11 w-[260px] items-center gap-2 rounded-[14px] border border-rim bg-card px-3 text-muted md:flex"
    >
      <Icon name="search" size="s" />
      <input
        aria-label={t('search')}
        placeholder={t('searchPlaceholder')}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        maxLength={60}
        className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted"
      />
    </form>
  );
}

/** One admin page (prototype `wpage`/`wtop`): subtitle over a 30 px title, search, theme, profile. */
export function AdminPage({
  title,
  subtitle,
  access,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  access: Access;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations('web.admin');
  const openNav = useOpenNav();
  const me = useAdminMe();
  return (
    <main className="flex min-w-0 flex-col gap-[18px] px-4 pt-5 pb-10 md:px-[30px] md:pt-[26px]">
      <div className="flex items-center gap-3">
        <span className="lg:hidden">
          <IconButton icon="dots" accessibilityLabel={t('nav.menu')} onPress={openNav} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          {subtitle ? <span className="truncate text-caption text-muted">{subtitle}</span> : null}
          <h1 className="m-0 truncate font-display text-[24px] font-bold tracking-[-0.02em] text-ink md:text-[30px]">
            {title}
          </h1>
        </span>
        {actions}
        <Search />
        <ThemeToggle />
        <ProfileMenu />
      </div>
      {!me.data ? (
        <LoadingBlocks rows={3} height={120} />
      ) : canOpen(me.data, access) ? (
        children
      ) : (
        <EmptyState title={t('noAccess.title')} body={t('noAccess.body')} />
      )}
    </main>
  );
}

/** A card section with a heading (prototype `.card` + `.h3`). */
export function Panel({
  title,
  trailing,
  children,
  className = '',
}: {
  title?: string;
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`glass-card flex min-w-0 flex-col gap-3 rounded-[24px] border border-rim bg-card p-5 ${className}`}
    >
      {title ? (
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 font-display text-heading text-ink">{title}</h2>
          {trailing}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** KPI tile row (prototype `kpis`). */
export function Kpis({
  items,
}: {
  items: readonly { label: string; value: string; note?: string; bad?: boolean }[];
}) {
  return (
    <div
      className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-(--kpi-cols)"
      style={{ '--kpi-cols': `repeat(${items.length}, minmax(0, 1fr))` } as CSSProperties}
    >
      {items.map((k) => (
        <div
          key={k.label}
          className="glass-card flex flex-col gap-1 rounded-[22px] border border-rim bg-card p-4"
        >
          <span className="text-caption text-muted">{k.label}</span>
          <b className="font-display text-[22px] font-bold text-ink tabular-nums md:text-[25px]">
            {k.value}
          </b>
          {k.note ? (
            <span
              className={`text-caption font-semibold ${k.bad ? 'text-danger-fg' : 'text-success-fg'}`}
            >
              {k.note}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
