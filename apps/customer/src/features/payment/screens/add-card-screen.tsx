import { newIdempotencyKey, useBasket, useSaveCard } from '@dhulai/api-client';
import { Button, Text, TextField, Toggle, useTheme } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useTranslations } from 'use-intl';
import { CardPreview } from '@/components/card-preview';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { useFormat } from '@/lib/format';
import { usePlaceOrder } from '../hooks/use-place-order';

const groups = (digits: string) => digits.replace(/(.{4})/g, '$1 ').trim();
const expiryOf = (raw: string) => {
  const d = raw.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

/**
 * Add card (prototype `addcard`). A sample form: the card number never leaves
 * this screen and only a stand-in token reaches the API. The payment gateway's
 * hosted fields replace this form in Phase 7.
 */
export function AddCardScreen() {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const basket = useBasket();
  const saveCard = useSaveCard();
  const order = usePlaceOrder();
  const [digits, setDigits] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [save, setSave] = useState(true);
  const [flipped, setFlipped] = useState(false);

  const complete =
    digits.length === 16 && expiry.length === 5 && cvv.length >= 3 && name.trim().length >= 2;
  const total = basket.data?.totals.total ?? 0;

  const pay = () =>
    saveCard.mutate(
      { gatewayToken: `sample-${newIdempotencyKey()}`, save },
      { onSuccess: (card) => order.place(card.id) },
    );

  return (
    <Screen
      title={t('addCard.title')}
      footer={
        <ScreenFooter>
          <Button
            title={t('addCard.pay', { amount: f.money(total) })}
            icon="lock"
            fullWidth
            disabled={!complete}
            loading={saveCard.isPending || order.pending}
            onPress={pay}
          />
        </ScreenFooter>
      }
    >
      <View style={styles.preview}>
        <CardPreview
          number={digits ? groups(digits.padEnd(16, '•')) : '•••• •••• •••• ••••'}
          holder={name.trim() ? name.toUpperCase() : t('addCard.holder').toUpperCase()}
          expiry={expiry || 'MM/YY'}
          flipped={flipped}
          cvv={cvv}
          width={Math.min(350, width - 40)}
        />
      </View>
      <TextField
        label={t('addCard.number')}
        icon="card"
        value={groups(digits)}
        onChangeText={(v) => setDigits(v.replace(/\D/g, '').slice(0, 16))}
        keyboardType="number-pad"
        autoComplete="cc-number"
        textContentType="creditCardNumber"
        maxLength={19}
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField
            label={t('addCard.expiry')}
            value={expiry}
            onChangeText={(v) => setExpiry(expiryOf(v))}
            placeholder="MM/YY"
            keyboardType="number-pad"
            autoComplete="cc-exp"
            maxLength={5}
          />
        </View>
        <View style={styles.flex}>
          <TextField
            label={t('addCard.cvv')}
            value={cvv}
            onChangeText={(v) => setCvv(v.replace(/\D/g, '').slice(0, 4))}
            placeholder="123"
            keyboardType="number-pad"
            autoComplete="cc-csc"
            secureTextEntry
            maxLength={4}
            onFocus={() => setFlipped(true)}
            onBlur={() => setFlipped(false)}
          />
        </View>
      </View>
      <TextField
        label={t('addCard.name')}
        value={name}
        onChangeText={setName}
        autoCapitalize="characters"
        autoComplete="cc-name"
        textContentType="name"
        maxLength={60}
      />
      <View style={styles.saveRow}>
        <View style={styles.flex}>
          <Text weight={700}>{t('addCard.save')}</Text>
          <Text variant="caption" tone="muted">
            {t('addCard.saveBody')}
          </Text>
        </View>
        <Toggle accessibilityLabel={t('addCard.save')} value={save} onChange={setSave} />
      </View>
      <View style={[styles.note, { backgroundColor: colors['info-bg'] }]}>
        <Text variant="caption" tone={colors['info-fg']}>
          {t('addCard.sample')}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  preview: { alignItems: 'center', marginTop: 6 },
  row: { flexDirection: 'row', gap: 8 },
  saveRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  note: { borderRadius: 14, padding: 12 },
});
