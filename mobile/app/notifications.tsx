import { dayBucket, formatRupees, type AppNotification, type NotificationKind } from '@app/shared';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Appear,
  Button,
  EmptyState,
  ErrorState,
  IconOrb,
  PressableScale,
  Screen,
  Skeleton,
  Text,
  type IconName,
} from '@/components/ui';
import { useNotifications, useReadNotifications } from '@/hooks/useAccount';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, type Tone } from '@/theme/tokens';

const LOOK: Record<NotificationKind, { icon: IconName; tone: Tone }> = {
  job: { icon: 'job', tone: 'lilac' },
  shift: { icon: 'calendar', tone: 'sky' },
  payment: { icon: 'wallet', tone: 'mint' },
  request: { icon: 'wrench', tone: 'peach' },
  review: { icon: 'star', tone: 'butter' },
  message: { icon: 'chat', tone: 'rose' },
  system: { icon: 'sparkles', tone: 'lilac' },
};

/** Money values arrive as numbers and are shown the Indian way: ₹2,640. */
export function useNotificationText() {
  const { t } = useTranslation();
  return (item: Pick<AppNotification, 'key' | 'params'>) => {
    const params = Object.fromEntries(
      Object.entries(item.params).map(([name, value]) => [
        name,
        name === 'amount' && typeof value === 'number' ? formatRupees(value) : value,
      ]),
    );
    // Keys are limited by NotificationKey; i18next can't type placeholders across a key union.
    const lookup = t as unknown as (key: string, options: object) => string;
    return lookup(`notify.${item.key}`, params);
  };
}

function Row({ item, now }: { item: AppNotification; now: number }) {
  const { ago } = useDateText();
  const { t } = useTranslation();
  const { glass, colors, shadows } = useTheme();
  const text = useNotificationText()(item);
  const look = LOOK[item.kind];
  const link = item.link;

  return (
    <PressableScale
      onPress={link ? () => router.push(link as Href) : undefined}
      disabled={!link}
      accessibilityLabel={[item.read ? '' : t('notify.new'), text, ago(item.at, now)]
        .filter(Boolean)
        .join(', ')}
      containerStyle={{ borderRadius: radii.lg, boxShadow: item.read ? undefined : shadows.card }}
      className="flex-row items-start gap-3 rounded-lg p-3"
      style={{
        backgroundColor: item.read ? 'transparent' : glass.fill,
        borderWidth: 1,
        borderColor: item.read ? 'transparent' : glass.edge,
      }}
    >
      <IconOrb icon={look.icon} tone={look.tone} size={44} />
      <View className="flex-1 gap-1">
        <Text variant={item.read ? 'body' : 'bodyStrong'}>{text}</Text>
        <Text variant="caption" color="textSecondary">
          {ago(item.at, now)}
        </Text>
      </View>
      {!item.read && (
        <View
          className="mt-2 h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: colors.primary }}
        />
      )}
    </PressableScale>
  );
}

export default function Notifications() {
  const { t } = useTranslation();
  const now = useNow(60_000);
  const { data, isPending, error, refetch } = useNotifications();
  const read = useReadNotifications();
  const unread = data?.some((item) => !item.read) ?? false;

  // What was on screen counts as seen once the user leaves.
  const { mutate: markAll } = read;
  useEffect(() => () => markAll(), [markAll]);

  const groups = (['today', 'yesterday', 'earlier'] as const)
    .map((bucket) => ({
      bucket,
      items: (data ?? []).filter((item) => dayBucket(item.at, now) === bucket),
    }))
    .filter(({ items }) => items.length > 0);

  return (
    <Screen title={t('notify.title')} onBack={() => router.back()}>
      {unread && (
        <View className="-mt-3 self-start">
          <Button
            compact
            variant="ghost"
            icon="check"
            label={t('notify.markAll')}
            onPress={() => markAll()}
          />
        </View>
      )}
      {isPending ? (
        <View className="gap-3">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} height={72} radius={radii.lg} />
          ))}
        </View>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : groups.length === 0 ? (
        <EmptyState icon="bell" title={t('notify.empty')} body={t('notify.emptyBody')} />
      ) : (
        groups.map(({ bucket, items }) => (
          <View key={bucket} className="gap-2">
            <Text variant="label" color="textSecondary">
              {t(`notify.${bucket}`)}
            </Text>
            {items.map((item, index) => (
              <Appear key={item.id} index={index}>
                <Row item={item} now={now} />
              </Appear>
            ))}
          </View>
        ))
      )}
    </Screen>
  );
}
