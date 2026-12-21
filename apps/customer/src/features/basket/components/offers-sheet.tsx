import { ApiError, usePromos, useUpdateBasket } from '@dhulai/api-client';
import type { Promo } from '@dhulai/contracts';
import {
  BottomSheet,
  Button,
  PressableScale,
  StatusPill,
  Text,
  TextField,
  useTheme,
} from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { LoadingBlocks } from '@/components/query-state';
import { useFormat } from '@/lib/format';

function Coupon({
  promo,
  applied,
  onPress,
}: {
  promo: Promo;
  applied: boolean;
  onPress: () => void;
}) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!promo.eligible}
      accessibilityRole="button"
      accessibilityState={{ selected: applied, disabled: !promo.eligible }}
      accessibilityLabel={`${promo.code}. ${promo.description}`}
      style={[
        styles.coupon,
        {
          backgroundColor: colors.card,
          borderColor: colors.rim,
          opacity: promo.eligible ? 1 : 0.5,
        },
        applied ? { boxShadow: `inset 0 0 0 2px ${colors.primary}` } : null,
      ]}
    >
      <View
        style={[
          styles.stub,
          {
            backgroundColor: applied ? '#315CF5' : colors['tint-1'],
            borderRightColor: colors.field,
          },
        ]}
      >
        <Text weight={700} tone={applied ? '#FFFFFF' : colors.primary} style={styles.big}>
          {promo.headline}
        </Text>
        <Text variant="caption" tone={applied ? '#FFFFFF' : colors.primary}>
          {t('offers.off')}
        </Text>
      </View>
      <View style={styles.couponBody}>
        <View style={styles.row8}>
          <Text weight={700}>{promo.code}</Text>
          {promo.bestValue ? <StatusPill label={t('offers.bestValue')} tone="warning" /> : null}
        </View>
        <Text variant="caption" tone="muted">
          {promo.description}
        </Text>
        <Text
          variant="caption"
          weight={600}
          tone={promo.eligible ? colors['success-fg'] : colors.muted}
        >
          {promo.eligible
            ? t('offers.save', { amount: f.money(promo.savings) })
            : t('offers.notEligible')}
        </Text>
      </View>
    </PressableScale>
  );
}

/** Offers for you (prototype promo sheet): best code first, or type one in. */
export function OffersSheet({
  visible,
  applied,
  onClose,
}: {
  visible: boolean;
  applied: string | null;
  onClose: () => void;
}) {
  const t = useTranslations();
  const promos = usePromos();
  const update = useUpdateBasket();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();

  const apply = (promoCode: string | null) => {
    setError(undefined);
    update.mutate(
      { promoCode },
      {
        onSuccess: () => {
          setCode('');
          onClose();
        },
        onError: (e) =>
          setError(
            e instanceof ApiError && e.code === 'PROMO_NOT_ELIGIBLE'
              ? t('offers.notEligible')
              : e instanceof ApiError && e.code === 'NOT_FOUND'
                ? t('offers.notFound')
                : t('app.errorBody'),
          ),
      },
    );
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('offers.title')}>
      <View style={styles.enter}>
        <View style={styles.flex}>
          <TextField
            label={t('offers.code')}
            icon="tag"
            value={code}
            onChangeText={(v) => setCode(v.toUpperCase())}
            placeholder={t('offers.enterCode')}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={30}
            error={error}
          />
        </View>
        <Button
          title={t('offers.apply')}
          small
          disabled={code.trim().length < 3}
          loading={update.isPending}
          onPress={() => apply(code.trim())}
          style={styles.apply}
        />
      </View>
      {promos.data ? (
        promos.data.map((promo) => (
          <Coupon
            key={promo.code}
            promo={promo}
            applied={promo.code === applied}
            onPress={() => apply(promo.code)}
          />
        ))
      ) : (
        <LoadingBlocks rows={3} height={96} />
      )}
      <View style={styles.footer}>
        <Text variant="caption" tone="muted">
          {t('offers.onePerOrder')}
        </Text>
        {applied ? (
          <Button title={t('offers.remove')} variant="ghost" small onPress={() => apply(null)} />
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  enter: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  apply: { marginBottom: 6 },
  coupon: { flexDirection: 'row', borderRadius: 24, borderWidth: 1, overflow: 'hidden' },
  stub: {
    width: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 2,
    borderStyle: 'dashed',
  },
  big: { fontSize: 20, lineHeight: 24 },
  couponBody: { flex: 1, gap: 2, padding: 14 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
