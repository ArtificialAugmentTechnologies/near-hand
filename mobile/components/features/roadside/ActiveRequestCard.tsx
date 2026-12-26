import { routeProgress, type ServiceRequest } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, ProgressBar, StatusPill, Text } from '@/components/ui';
import { useNow } from '@/hooks/useNow';
import { useTheme } from '@/theme/ThemeProvider';
import { ServiceIcon, useServiceName } from './ServiceParts';

/** "Finding a mechanic", "Karthik is on the way, about 6 min"… */
export function useRequestHeadline() {
  const { t } = useTranslation();
  const now = useNow(1000);
  return ({ status, shop, route }: ServiceRequest) => {
    const name = shop?.ownerName ?? '';
    if (status === 'onTheWay' && route) {
      const left = Math.max(1, Math.round(route.minutes * (1 - routeProgress(route, now))));
      return { title: t('track.onTheWay', { name }), body: t('track.eta', { minutes: left }) };
    }
    return {
      title: t(`track.${status}`, { name }),
      body: t(`track.${status}Body`, { shop: shop?.name ?? '' }),
    };
  };
}

const PROGRESS = { requested: 0.1, accepted: 0.25, onTheWay: 0.5, arrived: 0.75, fixing: 0.88 };

export function ActiveRequestCard({ request }: { request: ServiceRequest }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const headline = useRequestHeadline()(request);
  const serviceName = useServiceName();
  const now = useNow(1000);
  const { status, route } = request;
  const value =
    status === 'onTheWay' && route
      ? PROGRESS.onTheWay + (PROGRESS.arrived - PROGRESS.onTheWay) * routeProgress(route, now)
      : (PROGRESS[status as keyof typeof PROGRESS] ?? 1);

  return (
    <Card stripe={colors.secondary}>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <ServiceIcon serviceTypeId={request.serviceTypeId} />
          <View className="flex-1 gap-0.5">
            <Text variant="caption" color="textSecondary">
              {serviceName(request.serviceTypeId)}
            </Text>
            <Text variant="h3" accessibilityLiveRegion="polite">
              {headline.title}
            </Text>
            <Text variant="label" color="textSecondary">
              {headline.body}
            </Text>
          </View>
        </View>
        <ProgressBar value={value} />
        <View className="flex-row items-center justify-between gap-3">
          <StatusPill status={status} />
          <Button
            compact
            label={t('track.open')}
            onPress={() =>
              router.push({ pathname: '/customer/track/[id]', params: { id: request.id } })
            }
          />
        </View>
      </View>
    </Card>
  );
}
