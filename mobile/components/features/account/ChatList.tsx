import type { Conversation } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Appear,
  Avatar,
  EmptyState,
  ErrorState,
  IconOrb,
  PressableScale,
  Skeleton,
  Text,
  VerifiedBadge,
} from '@/components/ui';
import { useConversations } from '@/hooks/useAccount';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';

/** The help desk gets its own mark instead of initials. */
export function PeerAvatar({
  peer,
  size = 'md',
}: {
  peer: Conversation['peer'];
  size?: 'sm' | 'md';
}) {
  if (peer.kind === 'support')
    return <IconOrb icon="support" tone="sky" size={size === 'md' ? 48 : 36} />;
  return <Avatar name={peer.name} size={size} />;
}

function ConversationRow({ conversation, now }: { conversation: Conversation; now: number }) {
  const { t } = useTranslation();
  const { ago } = useDateText();
  const { glass, shadows } = useTheme();
  const { peer, unread } = conversation;
  const preview = conversation.lastFromMe
    ? t('chat.you', { text: conversation.lastText })
    : conversation.lastText;
  const name = peer.kind === 'support' ? t('chat.support') : peer.name;

  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/chat/[id]', params: { id: conversation.id } })}
      accessibilityLabel={[name, unread ? t('notify.unread', { count: unread }) : '', preview]
        .filter(Boolean)
        .join(', ')}
      containerStyle={{ borderRadius: radii.lg, boxShadow: shadows.card }}
      className="flex-row items-center gap-3 rounded-lg p-3"
      style={{ backgroundColor: glass.fill, borderWidth: 1, borderColor: glass.edge }}
    >
      <PeerAvatar peer={peer} />
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-1.5">
          <Text variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>
            {name}
          </Text>
          {peer.verified && peer.kind !== 'support' && <VerifiedBadge compact />}
          <View className="flex-1" />
          <Text variant="caption" color={unread ? 'primaryText' : 'textSecondary'}>
            {ago(conversation.lastAt, now)}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Text
            variant={unread ? 'label' : 'caption'}
            color={unread ? 'textPrimary' : 'textSecondary'}
            numberOfLines={1}
            style={{ flex: 1 }}
          >
            {preview}
          </Text>
          {unread > 0 && (
            <View className="h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5">
              <Text variant="caption" color="onPrimary" tabular>
                {unread}
              </Text>
            </View>
          )}
        </View>
      </View>
    </PressableScale>
  );
}

/** Every conversation for the role on screen, newest first. */
export function ChatList() {
  const { t } = useTranslation();
  const now = useNow(60_000);
  const { data, isPending, error, refetch } = useConversations();

  if (isPending) {
    return (
      <View className="gap-3">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} height={76} radius={radii.lg} />
        ))}
      </View>
    );
  }
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (data.length === 0) {
    return <EmptyState icon="chat" title={t('chat.emptyTitle')} body={t('chat.emptyBody')} />;
  }
  return (
    <View className="gap-3">
      {data.map((conversation, index) => (
        <Appear key={conversation.id} index={index}>
          <ConversationRow conversation={conversation} now={now} />
        </Appear>
      ))}
    </View>
  );
}
