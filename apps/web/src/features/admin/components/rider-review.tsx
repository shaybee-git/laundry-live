'use client';

import { useAdminRider, useRiderDecision } from '@dhulai/api-client';
import { Avatar, Button, StatusPill, Text, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LoadingBlocks } from '@/components/query-state';
import { date } from '@/lib/format';
import { DecisionSheet, type ReasonAction } from './decision-sheet';

export const STATUS_TONE = {
  pending: 'warning',
  active: 'success',
  banned: 'danger',
  declined: 'danger',
} as const;
const CHECK_TONE = {
  valid: 'text-success-fg',
  clear: 'text-success-fg',
  pending: 'text-warning-fg',
  failed: 'text-danger-fg',
  flagged: 'text-danger-fg',
} as const;

/** Review panel (prototype `w-ariders`): checks, masked CNIC, and the decision buttons. */
export function RiderReview({ riderId }: { riderId: string }) {
  const t = useTranslations('admin');
  const toast = useToast();
  const rider = useAdminRider(riderId);
  const decide = useRiderDecision();
  const [sheet, setSheet] = useState<ReasonAction | null>(null);
  const r = rider.data;
  if (!r) return <LoadingBlocks rows={2} height={140} />;

  const quick = (action: 'approve' | 'restore') =>
    decide.mutate(
      { riderId: r.id, decision: { action } },
      { onSuccess: () => toast.show(t(`riders.toast.${action}`, { name: r.name })) },
    );

  const checks = [
    [
      t('review.face'),
      r.faceMatchPercent !== null ? `${r.faceMatchPercent}%` : '—',
      r.faceMatchPercent !== null && r.faceMatchPercent >= 90
        ? 'text-success-fg'
        : 'text-warning-fg',
    ],
    [t('review.cnicCheck'), t(`review.check.${r.cnicCheck}`), CHECK_TONE[r.cnicCheck]],
    [t('review.background'), t(`review.bg.${r.backgroundCheck}`), CHECK_TONE[r.backgroundCheck]],
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <Avatar name={r.name} size={64} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <Text variant="heading">{r.name}</Text>
          <Text variant="caption" tone="muted">{`${r.phoneMasked} · ${r.zone ?? '—'}`}</Text>
          <span className="self-start">
            <StatusPill tone={STATUS_TONE[r.status]} label={t(`riders.status.${r.status}`)} />
          </span>
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {checks.map(([label, value, tone]) => (
          <div key={label} className="flex flex-col rounded-[14px] bg-soft px-3 py-2.5">
            <span className="text-caption text-muted">{label}</span>
            <b className={tone}>{value}</b>
          </div>
        ))}
      </div>
      <dl className="m-0 grid grid-cols-2 gap-3 text-caption">
        {[
          [t('review.cnic'), r.cnicMasked],
          [t('review.vehicle'), r.vehicle],
          [t('review.zone'), r.zone ?? '—'],
          [t('review.payout'), r.payoutLabel],
          [t('review.applied'), r.submittedAt ? date(r.submittedAt) : '—'],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col">
            <dt className="text-muted">{label}</dt>
            <dd className="m-0 font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <Text variant="caption" tone="muted">
        {t('review.photosLater')}
      </Text>
      {r.reason ? (
        <p className="m-0 rounded-2xl bg-danger-bg px-3 py-2 text-caption text-danger-fg">
          {r.reason}
        </p>
      ) : null}
      <div className="flex gap-2">
        {r.status === 'pending' ? (
          <>
            <div className="flex-1">
              <Button
                title={t('riders.decline')}
                variant="secondary"
                fullWidth
                onPress={() => setSheet('decline')}
                testID="decline"
              />
            </div>
            <div className="flex-1">
              <Button
                title={t('review.approve')}
                icon="check"
                fullWidth
                loading={decide.isPending}
                onPress={() => quick('approve')}
                testID="approve"
              />
            </div>
          </>
        ) : r.status === 'active' ? (
          <Button
            title={t('review.ban')}
            icon="ban"
            variant="secondary"
            fullWidth
            onPress={() => setSheet('ban')}
            testID="ban"
          />
        ) : (
          <Button
            title={t('riders.restore')}
            variant="secondary"
            fullWidth
            loading={decide.isPending}
            onPress={() => quick('restore')}
            testID="restore"
          />
        )}
      </div>
      <DecisionSheet riderId={r.id} name={r.name} action={sheet} onClose={() => setSheet(null)} />
    </div>
  );
}
