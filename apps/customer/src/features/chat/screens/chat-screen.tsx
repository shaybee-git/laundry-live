import { useChat, useSendChat } from '@dhulai/api-client';
import {
  Avatar,
  Chip,
  GlassView,
  IconButton,
  PressableScale,
  Icon,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { BackButton } from '@/components/screen';
import { LoadingBlocks } from '@/components/query-state';
import { TypingDots } from '../components/typing-dots';

const ME = 'linear-gradient(180deg, #4A72FF, #2448D8)';

/** Chat with your rider (prototype `chat`). Numbers stay masked; replies come from the server. */
export function ChatScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors, c } = useTheme();
  const insets = useSafeAreaInsets();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const chat = useChat(id);
  const send = useSendChat(id);
  const [text, setText] = useState('');
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);

  const thread = chat.data;
  const name = thread?.rider.name.split(' ')[0] ?? '';
  const quick = [t('chat.quick1'), t('chat.quick2'), t('chat.quick3'), t('chat.quick4')];

  useEffect(() => {
    const timer = setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 50);
    return () => clearTimeout(timer);
  }, [thread?.messages.length, thread?.typing]);

  const submit = (value: string) => {
    const body = value.trim();
    if (!body || send.isPending) return;
    send.mutate(body, { onSuccess: () => setText('') });
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <GlassView
        level="bar"
        fill={c['header-fill']}
        style={[styles.header, { paddingTop: insets.top + 8 }]}
      >
        <BackButton />
        <View style={styles.who}>
          {thread ? (
            <Avatar name={thread.rider.name} size={42} background="#315CF5" color="#FFFFFF" />
          ) : null}
          <View>
            <Text weight={700}>{thread?.rider.name ?? ' '}</Text>
            {thread?.etaMinutes != null ? (
              <Text variant="caption" tone={colors['success-fg']}>
                {thread.etaMinutes === 0
                  ? t('tracking.arrived')
                  : t('chat.status', { minutes: thread.etaMinutes })}
              </Text>
            ) : null}
          </View>
        </View>
        <IconButton
          icon="phone"
          accessibilityLabel={t('tracking.call')}
          onPress={() => toast.show(t('tracking.callMasked'))}
        />
      </GlassView>

      <ScrollView
        ref={scroller}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <Text variant="caption" tone="muted" align="center" style={styles.masked}>
          {t('chat.masked')}
        </Text>
        {!thread ? <LoadingBlocks rows={3} height={48} /> : null}
        {thread?.messages.map((m) => {
          const mine = m.from === 'me';
          return (
            <Animated.View
              key={m.id}
              entering={FadeInUp.duration(250)}
              style={[
                styles.msg,
                mine
                  ? [styles.me, { backgroundImage: ME }]
                  : [styles.them, { backgroundColor: colors.card, borderColor: colors.rim }],
              ]}
            >
              <Text tone={mine ? '#FFFFFF' : undefined} style={styles.msgText}>
                {m.text}
              </Text>
            </Animated.View>
          );
        })}
        {thread?.typing ? (
          <View
            style={[
              styles.msg,
              styles.them,
              styles.typing,
              { backgroundColor: colors.card, borderColor: colors.rim },
            ]}
          >
            <TypingDots label={t('chat.typing', { name })} />
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(16, insets.bottom + 8) }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quick}
          keyboardShouldPersistTaps="handled"
        >
          {quick.map((q) => (
            <Chip key={q} label={q} onPress={() => submit(q)} />
          ))}
        </ScrollView>
        <View style={styles.compose}>
          <GlassView
            level="control"
            fill={c['control-fill']}
            style={[styles.input, { boxShadow: c['control-shadow'] }]}
          >
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={t('chat.placeholder', { name })}
              placeholderTextColor={colors.muted}
              accessibilityLabel={t('chat.placeholder', { name })}
              onSubmitEditing={() => submit(text)}
              returnKeyType="send"
              maxLength={1000}
              style={[styles.inputText, { color: colors.ink }]}
            />
          </GlassView>
          <PressableScale
            onPress={() => submit(text)}
            accessibilityRole="button"
            accessibilityLabel={t('chat.send')}
            style={[styles.send, { backgroundImage: ME }]}
          >
            <Icon name="nav" size="s" color="#FFFFFF" />
          </PressableScale>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  who: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  body: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 10 },
  masked: { paddingVertical: 6 },
  msg: { maxWidth: '78%', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20 },
  me: { alignSelf: 'flex-end', borderBottomRightRadius: 6 },
  them: { alignSelf: 'flex-start', borderWidth: 1, borderBottomLeftRadius: 6 },
  typing: { padding: 0 },
  msgText: { fontSize: 15, lineHeight: 21 },
  footer: { paddingHorizontal: 20, paddingTop: 10, gap: 10 },
  quick: { gap: 8 },
  compose: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, height: 52, borderRadius: 26, paddingHorizontal: 18, justifyContent: 'center' },
  inputText: { fontSize: 15, height: '100%' },
  send: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
