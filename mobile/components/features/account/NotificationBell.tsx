import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, PressableScale, Text } from '@/components/ui';
import { useUnreadCount } from '@/hooks/useAccount';
import { onGradient, onGradientGlass } from '@/theme/tokens';

/** A frosted bell for the brand header, with a count of unread notifications. */
export function NotificationBell() {
  const { t } = useTranslation();
  const unread = useUnreadCount();
  const label = unread
    ? `${t('notify.title')}, ${t('notify.unread', { count: unread })}`
    : t('notify.title');

  return (
    <PressableScale
      onPress={() => router.push('/notifications')}
      accessibilityLabel={label}
      className="h-12 w-12 items-center justify-center rounded-full"
      style={{
        backgroundColor: onGradientGlass.fill,
        borderWidth: 1,
        borderColor: onGradientGlass.edge,
      }}
    >
      <Icon name="bell" size={22} tint={onGradient} />
      {unread > 0 && (
        <View className="absolute -right-0.5 -top-0.5 h-5 min-w-[20px] items-center justify-center rounded-full bg-error px-1">
          <Text variant="caption" color="onError" tabular>
            {unread > 9 ? '9+' : unread}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}
