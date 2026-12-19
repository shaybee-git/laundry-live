'use client';

import { useAdminDashboard, useAdminMe } from '@dhulai/api-client';
import { Icon, StatusPill } from '@dhulai/ui-web';
import { formatKarachiDate, karachiParts } from '@dhulai/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { LoadingBlocks } from '@/components/query-state';
import { rsCompact } from '@/lib/format';
import { canOpen } from '../lib/access';
import { AdminPage, Kpis, Panel } from '../components/admin-page';
import { InsightsPanels } from '../components/insights-panels';

const greetingKey = (hour: number) =>
  hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : ('evening' as const);
const TONE = { unassigned: 'warning', late: 'danger', payment_failed: 'info' } as const;

/** Overview & insights (prototype `w-admin`). */
export function OverviewScreen() {
  const t = useTranslations('admin.today');
  const tw = useTranslations('web.admin');
  const me = useAdminMe().data;
  const dash = useAdminDashboard();
  // The clock is read only once the admin is loaded, i.e. in the browser, never during prerender.
  const now = me ? new Date() : null;
  const d = dash.data;
  return (
    <AdminPage
      access={null}
      title={
        me && now
          ? t(`greeting.${greetingKey(karachiParts(now).hour)}`, {
              name: me.name.split(' ')[0] ?? '',
            })
          : tw('nav.overview')
      }
      subtitle={now ? tw('top.live', { date: formatKarachiDate(now, 'long') }) : undefined}
    >
      {!d ? (
        <LoadingBlocks rows={2} height={110} />
      ) : (
        <>
          <Kpis
            items={[
              {
                label: t('revenue'),
                value: rsCompact(d.revenueToday),
                note: `${d.revenueChangePercent >= 0 ? '+' : '–'}${Math.abs(d.revenueChangePercent)}%`,
                bad: d.revenueChangePercent < 0,
              },
              { label: t('orders'), value: String(d.orders) },
              {
                label: t('onTime'),
                value: `${d.onTimePercent.toFixed(1)}%`,
                bad: d.onTimePercent < 90,
              },
              {
                label: t('riders'),
                value: `${d.ridersLive} / ${d.ridersTotal}`,
                note: tw('overview.applications', { count: d.applicationsWaiting }),
                bad: d.applicationsWaiting > 0,
              },
            ]}
          />
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Panel title={tw('overview.pipeline')}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['pickup', 'facility', 'ready', 'out'] as const).map((stage) => (
                  <div
                    key={stage}
                    className="rounded-2xl bg-soft p-3 text-center font-semibold text-ink"
                  >
                    {t(`stage.${stage}`, { count: d.pipeline[stage] })}
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title={t('attention')}>
              <ul className="m-0 flex list-none flex-col p-0">
                {d.attention
                  .filter((a) => a.count > 0)
                  .map((a) => (
                    <li key={a.kind}>
                      <Link
                        href={ROUTES.adminOrders}
                        className="flex min-h-11 items-center justify-between gap-2"
                      >
                        <StatusPill
                          tone={TONE[a.kind]}
                          label={t(`alert.${a.kind}`, { count: a.count })}
                        />
                        <span className="flex items-center gap-1 truncate text-caption text-muted">
                          {a.kind === 'payment_failed'
                            ? t('alertDetail.payment_failed')
                            : t(`alertDetail.${a.kind}`, { refs: a.refs.join(', ') })}
                          <Icon name="chev" size="s" />
                        </span>
                      </Link>
                    </li>
                  ))}
                {d.applicationsWaiting > 0 ? (
                  <li>
                    <Link
                      href={ROUTES.adminRiders}
                      className="flex min-h-11 items-center justify-between"
                    >
                      <StatusPill
                        tone="warning"
                        label={tw('overview.applications', { count: d.applicationsWaiting })}
                      />
                      <Icon name="chev" size="s" />
                    </Link>
                  </li>
                ) : null}
              </ul>
            </Panel>
          </div>
        </>
      )}
      {canOpen(me, 'insights') ? <InsightsPanels /> : null}
    </AdminPage>
  );
}
