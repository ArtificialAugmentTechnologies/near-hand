import { formatRupees, localityById, VISIT_FEE } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { CityMap } from '@/components/features/roadside/CityMap';
import {
  ServiceIcon,
  useHoursText,
  useServiceName,
} from '@/components/features/roadside/ServiceParts';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  InfoRow,
  RatingStars,
  roundDistance,
  Screen,
  Skeleton,
  Text,
  VerifiedBadge,
} from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { useActiveRequest, useShop } from '@/hooks/useCustomer';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';

const back = () => (router.canGoBack() ? router.back() : router.replace('/customer/shops'));

export default function ShopPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const hoursText = useHoursText();
  const serviceName = useServiceName();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const home = useSession((state) => state.user?.profiles.customer?.localityId ?? '');
  const area = from ?? home;
  const { shop, isPending, error, refetch } = useShop(id, area);
  const active = useActiveRequest();

  if (!shop) {
    return (
      <Screen title={t('shops.title')} onBack={back}>
        {isPending ? (
          <Skeleton height={320} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <EmptyState title={t('apiErrors.not_found')} />
        )}
      </Screen>
    );
  }

  const you = localityById(area)?.centre;
  const distance = roundDistance(shop.distanceM);
  const distanceText = t(distance.unit === 'km' ? 'common.distanceKm' : 'common.distanceM', {
    value: distance.value,
  });
  const directions = () =>
    void Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${shop.location.lat},${shop.location.lng}`,
    );

  return (
    <Screen
      title={shop.name}
      subtitle={`${shop.address}, ${localityById(shop.localityId)?.name[locale] ?? ''}`}
      onBack={back}
      footer={
        <>
          {USE_MOCK_API && (
            <Text variant="caption" color="textSecondary" align="center">
              {t('shops.testDirections')}
            </Text>
          )}
          <Button hero icon="directions" label={t('shops.directions')} onPress={directions} />
          {shop.comesToYou && !active && (
            <Button
              variant="secondary"
              icon="bike"
              label={t('customer.getHelp')}
              onPress={() => router.push('/customer/request')}
            />
          )}
        </>
      }
    >
      <View className="flex-row flex-wrap items-center gap-2">
        <Badge
          dot
          tone={shop.open ? 'success' : 'neutral'}
          label={t(shop.open ? 'roadside.open' : 'roadside.closed')}
        />
        {shop.comesToYou && <Badge tone="secondary" icon="bike" label={t('roadside.comesToYou')} />}
        {shop.verified && <VerifiedBadge />}
        <RatingStars value={shop.rating} count={shop.ratingCount} />
      </View>

      <CityMap
        height={200}
        markers={[
          { id: shop.id, at: shop.location, kind: 'shop', label: shop.name, selected: true },
          ...(you ? [{ id: 'you', at: you, kind: 'you' as const, label: t('shops.you') }] : []),
        ]}
        fit={you ? [you, shop.location] : [shop.location]}
        summary={t('shops.mapOne', { shop: shop.name, distance: distanceText })}
      />

      <Card>
        <View className="gap-4">
          <InfoRow icon="clock" label={t('shops.hours')}>
            {hoursText(shop)}
          </InfoRow>
          <InfoRow icon="pin" label={t('jobs.away')}>
            {distanceText}
          </InfoRow>
          <InfoRow icon="bike" label={t('shops.area')}>
            {shop.serviceRadiusKm > 0
              ? t('shops.radius', { km: shop.serviceRadiusKm })
              : t('roadside.counterOnly')}
          </InfoRow>
          <InfoRow icon="wrench" label={t('shops.done')}>
            {t('roadside.jobsDone', { number: shop.jobsDone })}
          </InfoRow>
        </View>
      </Card>

      <View className="gap-3">
        <Text variant="h2">{t('shops.services')}</Text>
        <Card>
          <View className="gap-4">
            {shop.services.map(({ serviceTypeId, price }) => (
              <View key={serviceTypeId} className="flex-row items-center gap-3">
                <ServiceIcon serviceTypeId={serviceTypeId} size={40} />
                <Text variant="bodyStrong" style={{ flex: 1 }}>
                  {serviceName(serviceTypeId)}
                </Text>
                <Text variant="price" color="accentText" tabular>
                  {formatRupees(price)}
                </Text>
              </View>
            ))}
          </View>
        </Card>
        <Text variant="caption" color="textSecondary">
          {t('shops.visitNote', { fee: formatRupees(VISIT_FEE) })}
        </Text>
      </View>
    </Screen>
  );
}
