import { useSendQuote } from '@dhulai/api-client';
import type { CustomQuoteRequest } from '@dhulai/contracts';
import { Button, Card, StatusPill, Text, TextField, useToast } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { useFormat } from '@/lib/format';

/** One custom piece waiting for a price; the quote lands in the customer's basket. */
export function QuoteCard({ quote }: { quote: CustomQuoteRequest }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const send = useSendQuote();
  const [rupees, setRupees] = useState(String(Math.round(quote.estimate / 100)));
  const price = Number(rupees) * 100;
  const valid = Number.isInteger(price) && price >= 100;

  const submit = () =>
    send.mutate(
      { quoteId: quote.id, price },
      {
        onSuccess: () => toast.show(t('admin.catalog.quoteSent', { name: quote.customerName })),
        onError: () => toast.show(t('app.errorBody')),
      },
    );

  return (
    <Card style={styles.card} testID={`quote-${quote.name}`}>
      <View style={styles.row}>
        <Text weight={700}>{quote.name}</Text>
        <StatusPill
          tone={quote.quoted !== null ? 'success' : 'warning'}
          label={t(quote.quoted !== null ? 'admin.catalog.quoted' : 'admin.catalog.needsQuote')}
        />
      </View>
      <Text variant="caption" tone="muted">
        {[quote.customerName, t(`admin.service.${quote.service}`), quote.notes]
          .filter(Boolean)
          .join(' · ')}
      </Text>
      {quote.quoted !== null ? (
        <Text variant="caption" weight={700}>
          {t('admin.catalog.quotedAt', { price: f.money(quote.quoted) })}
        </Text>
      ) : (
        <View style={styles.form}>
          <View style={styles.flex}>
            <TextField
              label={t('admin.catalog.quote')}
              prefix="Rs"
              value={rupees}
              onChangeText={(text) => setRupees(text.replace(/\D/g, ''))}
              keyboardType="number-pad"
              maxLength={6}
              testID="quote-price"
            />
          </View>
          <Button
            title={t('admin.catalog.send')}
            small
            disabled={!valid}
            loading={send.isPending}
            onPress={submit}
            testID="send-quote"
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  form: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  flex: { flex: 1 },
});
