import { BRAND, ICON_NAMES, STATUS, TYPE_SCALE, type TypeRole } from '@dhulai/tokens';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Text } from '../components/text';
import { GlassView } from '../glass/glass-view';
import { Icon } from '../icons/icon';
import { BrandMark } from '../illustrations/brand-mark';
import { ShirtOrbit } from '../illustrations/shirt-orbit';
import { Towels } from '../illustrations/towels';
import { TabBar } from '../navigation/tab-bar';
import { useTheme } from '../theme/theme-context';
import { KitRow, KitSection } from './kit-section';

/** Brand block: mark, wordmark, tagline, app icons and the two illustrations. */
export function KitBrand() {
  const t = useTranslations();
  const { scheme } = useTheme();
  const ink = scheme === 'dark' ? BRAND.white : BRAND.navy;
  return (
    <KitSection>
      <View style={styles.wordmark}>
        <BrandMark
          width={72}
          color={ink}
          background={scheme === 'dark' ? '#0B1533' : BRAND.iceBlue}
        />
        <Text variant="display" tone={ink}>
          {t('common.appName')}
        </Text>
      </View>
      <Text variant="heading" tone="#4C74FF">
        {t('common.tagline')}
      </Text>
      <Text variant="body" tone="muted">
        {t('kit.intro')}
      </Text>
      <KitRow gap={16}>
        <View style={[styles.appIcon, styles.appIconBlue]}>
          <BrandMark width={60} color={BRAND.white} background="#2448D8" />
        </View>
        <View style={[styles.appIcon, styles.appIconWhite]}>
          <BrandMark width={60} color={BRAND.navy} background={BRAND.white} />
        </View>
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
  const { c } = useTheme();
  return (
    <KitSection title={t('kit.colour')} lead={t('kit.colourLead')}>
      <View style={styles.grid}>
        {SWATCHES.map(([name, hex]) => (
          <View key={name} style={styles.swatch}>
            <View
              style={[styles.chipColour, { backgroundColor: hex, boxShadow: c['card-shadow'] }]}
            />
            <Text variant="caption" weight={600}>
              {name}
            </Text>
            <Text variant="caption" tone="muted" tabular>
              {hex}
            </Text>
          </View>
        ))}
      </View>
      {SEMANTIC.map(([key, colour]) => (
        <View key={key} style={[styles.semantic, { backgroundColor: colour.bg }]}>
          <View style={[styles.dot, { backgroundColor: colour.base }]} />
          <Text variant="body" weight={600} tone={colour.base} style={styles.flex}>
            {t(key)}
          </Text>
          <Text variant="caption" tone={colour.base} tabular>
            {colour.base}
          </Text>
        </View>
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
        <View key={role} style={styles.typeRow}>
          <Text variant="caption" tone="muted" tabular>
            {`${role[0]?.toUpperCase() ?? ''}${role.slice(1)} ${TYPE_SCALE[role].size} / ${TYPE_SCALE[role].weight}`}
          </Text>
          <Text variant={role}>{sample}</Text>
        </View>
      ))}
    </KitSection>
  );
}

export function KitGlass() {
  const t = useTranslations();
  const { c } = useTheme();
  return (
    <KitSection title={t('kit.glass')} lead={t('kit.glassLead')}>
      <GlassView level="card" style={[styles.glassCard, { boxShadow: c['card-shadow'] }]}>
        <Text variant="label">{t('kit.glassCard')}</Text>
        <Text variant="caption" tone="muted">
          {t('kit.glassCardBody')}
        </Text>
      </GlassView>
      <GlassView
        level="sheet"
        scrolls
        fill={c['sheet-fill']}
        style={[styles.glassSheet, { boxShadow: c['sheet-shadow'] }]}
      >
        <Text variant="label">{t('kit.glassSheet')}</Text>
        <Text variant="caption" tone="muted">
          {t('kit.glassSheetBody')}
        </Text>
      </GlassView>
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
  const { colors, c } = useTheme();
  return (
    <KitSection title={t('kit.icons')} lead={t('kit.iconsLead')}>
      <View style={styles.iconGrid}>
        {ICON_NAMES.map((name) => (
          <View key={name} style={[styles.iconTile, { backgroundColor: c['add-fill'] }]}>
            <Icon name={name} color={colors.primary} />
            <Text variant="caption" tone="muted" numberOfLines={1} style={styles.iconName}>
              {name}
            </Text>
          </View>
        ))}
      </View>
    </KitSection>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  appIcon: {
    width: 96,
    height: 96,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appIconBlue: {
    backgroundImage: 'linear-gradient(180deg, #4A72FF, #2448D8)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 20px 40px rgba(49,92,245,0.35)',
  },
  appIconWhite: { backgroundColor: '#FFFFFF', boxShadow: '0 20px 40px rgba(23,37,84,0.12)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  swatch: { width: '30%', minWidth: 96, gap: 4 },
  chipColour: { height: 64, borderRadius: 18 },
  semantic: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, padding: 14 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  typeRow: { gap: 2 },
  glassCard: { borderRadius: 24, padding: 16, gap: 4 },
  glassSheet: { borderRadius: 30, padding: 18, gap: 4 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconTile: {
    width: 76,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 18,
  },
  iconName: { fontSize: 10 },
});
