import { useFaqs } from '@dhulai/api-client';
import { Card, GlassView, Icon, PressableScale, Text, useTheme, useToast } from '@dhulai/ui';
import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';

/** Help & FAQ (prototype `help`): searchable accordion and ways to reach support. */
export function HelpScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors, c } = useTheme();
  const faqs = useFaqs();
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  return (
    <Screen title={t('help.heading')} barTitle={t('help.title')}>
      <GlassView
        level="control"
        fill={c['control-fill']}
        style={[styles.search, { boxShadow: c['control-shadow'] }]}
      >
        <Icon name="search" size="s" color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('help.search')}
          placeholderTextColor={colors.muted}
          accessibilityLabel={t('help.search')}
          style={[styles.input, { color: colors.ink }]}
        />
      </GlassView>
      <QueryState query={faqs} rows={5}>
        {(data) => {
          const q = query.trim().toLowerCase();
          const items = q
            ? data.items.filter(
                (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q),
              )
            : data.items;
          if (!items.length)
            return (
              <Text tone="muted" align="center">
                {t('help.noResults', { query: query.trim() })}
              </Text>
            );
          return (
            <Card style={styles.list}>
              {items.map((faq, i) => {
                const expanded = open === faq.id;
                return (
                  <Fragment key={faq.id}>
                    {i > 0 ? <View style={[styles.hr, { backgroundColor: colors.rim }]} /> : null}
                    <Animated.View layout={LinearTransition}>
                      <Pressable
                        onPress={() => setOpen(expanded ? null : faq.id)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded }}
                        style={styles.q}
                      >
                        <Text weight={600} style={styles.flex}>
                          {faq.question}
                        </Text>
                        <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
                          <Icon name="down" size="s" />
                        </View>
                      </Pressable>
                      {expanded ? (
                        <Animated.View
                          entering={FadeIn.duration(200)}
                          exiting={FadeOut.duration(120)}
                        >
                          <Text variant="caption" tone="muted" style={styles.a}>
                            {faq.answer}
                          </Text>
                        </Animated.View>
                      ) : null}
                    </Animated.View>
                  </Fragment>
                );
              })}
            </Card>
          );
        }}
      </QueryState>
      <View style={styles.contact}>
        <PressableScale
          onPress={() => toast.show(t('help.chatToast'))}
          accessibilityRole="button"
          style={styles.flex}
        >
          <Card style={styles.way}>
            <Icon name="chat" color={colors.primary} />
            <Text weight={700}>{t('help.chat')}</Text>
            <Text variant="caption" tone="muted">
              {t('help.chatBody')}
            </Text>
          </Card>
        </PressableScale>
        <PressableScale
          onPress={() => toast.show(t('help.callSoon'))}
          accessibilityRole="button"
          style={styles.flex}
        >
          <Card style={styles.way}>
            <Icon name="phone" color={colors.primary} />
            <Text weight={700}>{t('help.call')}</Text>
            <Text variant="caption" tone="muted">
              {t('help.callBody')}
            </Text>
          </Card>
        </PressableScale>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: {
    height: 56,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  input: { flex: 1, height: '100%', fontSize: 16 },
  list: { paddingVertical: 4, paddingHorizontal: 16 },
  hr: { height: 1 },
  q: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12 },
  a: { paddingBottom: 14 },
  contact: { flexDirection: 'row', gap: 8 },
  way: { alignItems: 'flex-start', gap: 10 },
});
