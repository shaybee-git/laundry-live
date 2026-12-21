import { usePartnerMe } from '@dhulai/api-client';
import type { PartnerMe } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import {
  Avatar,
  Card,
  Icon,
  PressableScale,
  SegmentedControl,
  StatusPill,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { endSession } from '@/lib/session';

type Scheme = 'light' | 'dark';
type Row = readonly [IconName, string, string];

function Rows({ rows }: { rows: readonly Row[] }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.list}>
      {rows.map(([icon, title, value], i) => (
        <View
          key={title}
          style={[
            styles.line,
            i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rim },
          ]}
        >
          <Icon name={icon} color={colors.primary} />
          <Text weight={600} style={styles.flex}>
            {title}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1} style={styles.value}>
            {value}
          </Text>
        </View>
      ))}
    </Card>
  );
}

function ProfileBody({ me }: { me: PartnerMe }) {
  const t = useTranslations();
  const toast = useToast();
  const { colors, scheme, setPreference } = useTheme();
  const vendor = me.role === 'vendor';
  const rows: readonly Row[] = vendor
    ? [
        ['store', t('partner.profile.shop'), me.address],
        [
          'users',
          t('partner.profile.staff'),
          t('partner.profile.people', { count: me.staff.length }),
        ],
        ['wallet', t('partner.profile.payout'), me.payoutLabel],
      ]
    : [
        [
          'id',
          t('partner.profile.cnic'),
          t(me.cnicVerified ? 'partner.profile.verified' : 'partner.profile.checking'),
        ],
        ['bike', t('partner.profile.vehicle'), me.vehicle ?? '—'],
        ['wallet', t('partner.profile.payout'), me.payoutLabel ?? '—'],
      ];
  return (
    <>
      <Card style={styles.head}>
        {vendor ? (
          <Tile
            icon="store"
            size={62}
            radius={31}
            background="#315CF5"
            color="#FFFFFF"
            iconSize="l"
          />
        ) : (
          <Avatar name={me.name} size={62} />
        )}
        <View style={styles.flex}>
          <Text variant="label" weight={700}>
            {vendor ? me.shopName : me.name}
          </Text>
          <Text variant="caption" tone="muted">
            {vendor
              ? t('partner.profile.vendorRole', { area: me.area })
              : t('partner.profile.riderRole', { code: me.riderCode ?? '', zone: me.zone ?? '' })}
          </Text>
          <View style={styles.pill}>
            <StatusPill tone="success" label={t('partner.profile.verified')} />
          </View>
        </View>
      </Card>
      <Rows rows={rows} />
      <Card style={styles.appearance}>
        <Icon name={scheme === 'dark' ? 'moon' : 'sun'} color={colors.primary} />
        <Text weight={600} style={styles.flex}>
          {t('theme.title')}
        </Text>
        <View style={styles.seg}>
          <SegmentedControl<Scheme>
            accessibilityLabel={t('theme.title')}
            value={scheme}
            onChange={setPreference}
            options={[
              { value: 'light', label: t('theme.light') },
              { value: 'dark', label: t('theme.dark') },
            ]}
          />
        </View>
      </Card>
      <Card style={styles.list}>
        <PressableScale
          onPress={() => toast.show(t('partner.support.toast'))}
          accessibilityRole="button"
          style={styles.line}
        >
          <Icon name="help" color={colors.primary} />
          <Text weight={600} style={styles.flex}>
            {t('partner.support.title')}
          </Text>
          <Icon name="chev" size="s" color={colors.muted} />
        </PressableScale>
        <PressableScale
          onPress={endSession}
          accessibilityRole="button"
          style={[
            styles.line,
            { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rim },
          ]}
          testID="sign-out"
        >
          <Icon name="logout" color={colors['danger-fg']} />
          <Text weight={700} tone={colors['danger-fg']} style={styles.flex}>
            {t('partner.profile.signOut')}
          </Text>
        </PressableScale>
      </Card>
    </>
  );
}

/** Rider and laundry partner profile (prototype `r-profile`, `v-profile`). */
export function ProfileScreen() {
  const t = useTranslations();
  const me = usePartnerMe();
  return (
    <Screen back={false} title={t('partner.tabs.profile')}>
      <QueryState query={me} rows={4}>
        {(data) => <ProfileBody me={data} />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pill: { alignSelf: 'flex-start', marginTop: 4 },
  list: { paddingVertical: 4, paddingHorizontal: 16, gap: 0 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 56 },
  value: { maxWidth: '50%' },
  appearance: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  seg: { width: 150 },
  flex: { flex: 1 },
});
