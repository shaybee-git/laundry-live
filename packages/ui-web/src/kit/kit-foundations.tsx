'use client';

import { BRAND, ICON_NAMES, STATUS, TYPE_SCALE, type TypeRole } from '@dhulai/tokens';
import { useTranslations } from 'use-intl';
import { Text } from '../components/text';
import { Icon } from '../icons/icon';
import { BrandMark } from '../illustrations/brand-mark';
import { ShirtOrbit } from '../illustrations/shirt-orbit';
import { Towels } from '../illustrations/towels';
import { TabBar } from '../navigation/tab-bar';
import { KitRow, KitSection } from './kit-section';

export function KitBrand() {
  const t = useTranslations();
  return (
    <KitSection>
      <div className="flex items-center gap-2.5 text-navy dark:text-white">
        <span className="dark:hidden">
          <BrandMark width={72} color={BRAND.navy} background={BRAND.iceBlue} />
        </span>
        <span className="hidden dark:inline">
          <BrandMark width={72} color={BRAND.white} background={BRAND.deepNavy} />
        </span>
        <Text variant="display" tone="inherit" as="p">
          {t('common.appName')}
        </Text>
      </div>
      <Text variant="heading" tone="#4C74FF" as="p">
        {t('common.tagline')}
      </Text>
      <Text variant="body" tone="muted" as="p">
        {t('kit.intro')}
      </Text>
      <KitRow gap={16}>
        <span className="flex size-24 items-center justify-center rounded-[26px] bg-[linear-gradient(180deg,#4A72FF,#2448D8)] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_20px_40px_rgba(49,92,245,0.35)]">
          <BrandMark width={60} color={BRAND.white} background="#2448D8" />
        </span>
        <span className="flex size-24 items-center justify-center rounded-[26px] bg-white shadow-[0_20px_40px_rgba(23,37,84,0.12)]">
          <BrandMark width={60} color={BRAND.navy} background={BRAND.white} />
        </span>
      </KitRow>
      <KitRow gap={16}>
        <ShirtOrbit width={150} />
        <Towels width={150} />
      </KitRow>
    </KitSection>
  );
}

const SWATCHES = [
  ['Electric Blue', BRAND.electricBlue],
  ['Navy Blue', BRAND.navy],
  ['Ice Blue', BRAND.iceBlue],
  ['White', BRAND.white],
  ['Slate', BRAND.slate],
] as const;

const SEMANTIC = [
  ['status.delivered', STATUS.success],
  ['status.awaitingPickup', STATUS.warning],
  ['status.paymentFailed', STATUS.danger],
  ['status.washing', STATUS.info],
] as const;

export function KitColour() {
  const t = useTranslations();
  return (
    <KitSection title={t('kit.colour')} lead={t('kit.colourLead')}>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-3">
        {SWATCHES.map(([name, hex]) => (
          <div key={name} className="flex flex-col gap-1">
            <span
              className="h-16 rounded-[18px] shadow-(--dh-c-card-shadow)"
              style={{ background: hex }}
            />
            <Text variant="caption" weight={600}>
              {name}
            </Text>
            <Text variant="caption" tone="muted" tabular>
              {hex}
            </Text>
          </div>
        ))}
      </div>
      {SEMANTIC.map(([key, colour]) => (
        <div
          key={key}
          className="flex items-center gap-2.5 rounded-[20px] p-3.5"
          style={{ background: colour.bg }}
        >
          <span className="size-3.5 rounded-full" style={{ background: colour.base }} />
          <Text variant="body" weight={600} tone={colour.base} className="flex-1">
            {t(key)}
          </Text>
          <Text variant="caption" tone={colour.base} tabular>
            {colour.base}
          </Text>
        </div>
      ))}
    </KitSection>
  );
}

export function KitTypography() {
  const t = useTranslations();
  const samples: readonly [TypeRole, string][] = [
    ['display', t('common.tagline')],
    ['title', t('kit.sampleBasket')],
    ['heading', t('kit.sampleOffers')],
    ['label', t('kit.sampleName')],
    ['body', t('kit.sampleBody')],
    ['caption', t('kit.sampleCaption')],
  ];
  return (
    <KitSection title={t('kit.typography')} lead={t('kit.typographyLead')}>
      {samples.map(([role, sample]) => (
        <div key={role} className="flex flex-col gap-0.5">
          <Text variant="caption" tone="muted" tabular>
            {`${role[0]?.toUpperCase() ?? ''}${role.slice(1)} ${TYPE_SCALE[role].size} / ${TYPE_SCALE[role].weight}`}
          </Text>
          <Text variant={role} as="p">
            {sample}
          </Text>
        </div>
      ))}
    </KitSection>
  );
}

export function KitGlass() {
  const t = useTranslations();
  return (
    <KitSection title={t('kit.glass')} lead={t('kit.glassLead')}>
      <div className="glass-card flex flex-col gap-1 rounded-card border border-rim bg-card p-4 shadow-(--dh-c-card-shadow)">
        <Text variant="label">{t('kit.glassCard')}</Text>
        <Text variant="caption" tone="muted">
          {t('kit.glassCardBody')}
        </Text>
      </div>
      <div className="glass-sheet flex flex-col gap-1 rounded-[30px] bg-(--dh-c-sheet-fill) p-[18px] shadow-(--dh-c-sheet-shadow)">
        <Text variant="label">{t('kit.glassSheet')}</Text>
        <Text variant="caption" tone="muted">
          {t('kit.glassSheetBody')}
        </Text>
      </div>
      <TabBar
        inline
        active="home"
        onChange={() => undefined}
        tabs={[
          { key: 'home', label: t('tabs.home'), icon: 'home' },
          { key: 'orders', label: t('tabs.orders'), icon: 'bag' },
          { key: 'account', label: t('tabs.account'), icon: 'user' },
        ]}
      />
    </KitSection>
  );
}

export function KitIcons() {
  const t = useTranslations();
  return (
    <KitSection title={t('kit.icons')} lead={t('kit.iconsLead')}>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2">
        {ICON_NAMES.map((name) => (
          <li
            key={name}
            className="flex flex-col items-center gap-1 rounded-[18px] bg-(--dh-c-add-fill) px-1 py-3 text-primary"
          >
            <Icon name={name} />
            <span className="truncate font-body text-[10px] text-muted">{name}</span>
          </li>
        ))}
      </ul>
    </KitSection>
  );
}
