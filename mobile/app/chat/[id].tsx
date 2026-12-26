import { MESSAGE_MAX, type ChatMessage } from '@app/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, KeyboardAvoidingView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PeerAvatar } from '@/components/features/account/ChatList';
import {
  Appear,
  Backdrop,
  ErrorState,
  Icon,
  IconButton,
  PressableScale,
  Skeleton,
  Text,
  VerifiedBadge,
} from '@/components/ui';
import { useConversations, useMarkChatRead, useMessages, useSendMessage } from '@/hooks/useAccount';
import { useDateText } from '@/hooks/useDateText';
import { detectScript, fontFamily } from '@/theme/fonts';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing, typeScale } from '@/theme/tokens';

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { glass, shadows } = useTheme();
  const conversation = useConversations().data?.find((item) => item.id === id);
  const messages = useMessages(id);
  const markRead = useMarkChatRead(id);
  const count = messages.data?.length ?? 0;

  // Seen as soon as it is open, and again whenever a new message arrives while it is.
  const { mutate: mark } = markRead;
  useEffect(() => {
    if (count > 0) mark();
  }, [count, mark]);

  const peer = conversation?.peer;
  const name = peer?.kind === 'support' ? t('chat.support') : (peer?.name ?? '');

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View className="flex-1">
        <Backdrop />
        <View
          className="flex-row items-center gap-3 px-4 pb-3"
          style={{
            paddingTop: insets.top + spacing[2],
            backgroundColor: glass.bar,
            borderBottomWidth: 1,
            borderColor: glass.edge,
            boxShadow: shadows.card,
          }}
        >
          <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />
          {peer && <PeerAvatar peer={peer} size="sm" />}
          <View className="flex-1">
            <View className="flex-row items-center gap-1.5">
              <Text variant="h3" numberOfLines={1} style={{ flexShrink: 1 }}>
                {name}
              </Text>
              {peer?.verified && peer.kind !== 'support' && <VerifiedBadge compact />}
            </View>
            {peer && (
              <Text variant="caption" color="textSecondary">
                {t(`chat.kind.${peer.kind}`)}
              </Text>
            )}
          </View>
        </View>

        {messages.isPending ? (
          <View className="flex-1 gap-3 p-4">
            <Skeleton width="70%" height={48} radius={radii.lg} />
            <View className="items-end">
              <Skeleton width="55%" height={48} radius={radii.lg} />
            </View>
          </View>
        ) : messages.error ? (
          <View className="flex-1 justify-center">
            <ErrorState error={messages.error} onRetry={() => void messages.refetch()} />
          </View>
        ) : (
          <FlatList
            data={[...messages.data].reverse()}
            inverted
            keyExtractor={(message) => message.id}
            contentContainerStyle={{ padding: spacing[4], gap: spacing[2] }}
            renderItem={({ item, index }) => <Bubble message={item} index={index} />}
            keyboardShouldPersistTaps="handled"
          />
        )}

        <Composer conversationId={id} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ message, index }: { message: ChatMessage; index: number }) {
  const { clock } = useDateText();
  const { textGradient, glass, shadows } = useTheme();
  const mine = message.fromMe;
  const shape = {
    borderRadius: radii.lg,
    borderBottomRightRadius: mine ? 6 : radii.lg,
    borderBottomLeftRadius: mine ? radii.lg : 6,
  };

  return (
    <Appear index={Math.min(index, 4)}>
      <View className={mine ? 'items-end' : 'items-start'}>
        <View
          className="max-w-[80%] overflow-hidden px-4 py-2.5"
          style={[
            shape,
            mine
              ? { boxShadow: shadows.glow }
              : { backgroundColor: glass.fill, borderWidth: 1, borderColor: glass.edge },
          ]}
        >
          {mine && (
            <LinearGradient
              colors={textGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <Text style={mine ? { color: onGradient } : undefined}>{message.text}</Text>
          <Text
            variant="caption"
            align="right"
            color={mine ? undefined : 'textSecondary'}
            style={mine ? { color: onGradient, opacity: 0.85 } : undefined}
          >
            {clock(message.at)}
          </Text>
        </View>
      </View>
    </Appear>
  );
}

function Composer({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, glass, textGradient } = useTheme();
  const [text, setText] = useState('');
  const send = useSendMessage(conversationId);
  const ready = text.trim().length > 0 && !send.isPending;

  const submit = () => {
    if (!ready) return;
    const message = text;
    setText('');
    // Put the text back if it could not be sent, so nothing typed is lost.
    send.mutate(message, { onError: () => setText(message) });
  };

  return (
    <View
      className="flex-row items-end gap-2 px-4 pt-3"
      style={{
        paddingBottom: insets.bottom + spacing[3],
        backgroundColor: glass.bar,
        borderTopWidth: 1,
        borderColor: glass.edge,
      }}
    >
      <View className="min-h-[48px] flex-1 justify-center rounded-lg border border-borderStrong bg-surface px-4">
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t('chat.placeholder')}
          accessibilityLabel={t('chat.placeholder')}
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.primary}
          multiline
          maxLength={MESSAGE_MAX}
          className="py-3 outline-none"
          style={{
            color: colors.textPrimary,
            fontSize: typeScale.body.size,
            maxHeight: 120,
            fontFamily: fontFamily(detectScript(text || t('chat.placeholder')), 'regular', false),
          }}
        />
      </View>
      <PressableScale
        onPress={submit}
        disabled={!ready}
        accessibilityLabel={t('chat.send')}
        accessibilityState={{ disabled: !ready }}
        className={`h-12 w-12 items-center justify-center overflow-hidden rounded-full ${
          ready ? '' : 'opacity-50'
        }`}
      >
        <LinearGradient colors={textGradient} style={StyleSheet.absoluteFill} />
        <View>
          <Icon name="send" size={22} tint={onGradient} />
        </View>
      </PressableScale>
    </View>
  );
}
