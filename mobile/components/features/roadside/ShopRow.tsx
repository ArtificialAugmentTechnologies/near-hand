import { formatRupees, priceFor, type ShopCard } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Badge,
  Card,
  DistanceTag,
  Icon,
  RatingStars,
  Skeleton,
  Text,
  VerifiedBadge,
} from '@/components/ui';
import { useServiceName } from './ServiceParts';

interface ShopRowProps {
  shop: ShopCard;
  /** Shows the price of this service rather than the shop's cheapest. */
  serviceTypeId?: string;
  /** The area distances were measured from, when it isn't the rider's own. */
  from?: string;
}

export function ShopRow({ shop, serviceTypeId, from }: ShopRowProps) {
  const { t } = useTranslation();
  const serviceName = useServiceName();
  const price =
    (serviceTypeId && priceFor(shop, serviceTypeId)) ||
    Math.min(...shop.services.map((service) => service.price));
  const open = t(shop.open ? 'roadside.open' : 'roadside.closed');

  return (
    <Card
      accessibilityLabel={`${shop.name}, ${open}, ${t('roadside.from', { price: formatRupees(price) })}`}
      onPress={() =>
        router.push({
          pathname: '/customer/shop/[id]',
          params: from ? { id: shop.id, from } : { id: shop.id },
        })
      }
    >
      <View className="gap-3">
        <View className="flex-row items-center gap-3">
          <View
            className={`h-12 w-12 items-center justify-center rounded-md ${
              shop.open ? 'bg-secondarySoft' : 'bg-surfaceAlt'
            }`}
          >
            <Icon name="shop" size={24} color={shop.open ? 'secondaryText' : 'textSecondary'} />
          </View>
          <View className="flex-1 gap-0.5">
            <View className="flex-row items-center gap-1.5">
              <Text variant="h3" numberOfLines={1} style={{ flexShrink: 1 }}>
                {shop.name}
              </Text>
              {shop.verified && <VerifiedBadge compact />}
            </View>
            <View className="flex-row flex-wrap items-center gap-3">
              <RatingStars value={shop.rating} count={shop.ratingCount} />
              <DistanceTag metres={shop.distanceM} />
            </View>
          </View>
          <View className="items-end">
            <Text variant="caption" color="textSecondary">
              {serviceTypeId ? serviceName(serviceTypeId) : t('roadside.fromLabel')}
            </Text>
            <Text variant="price" color="accentText" tabular>
              {formatRupees(price)}
            </Text>
          </View>
        </View>
        <View className="flex-row flex-wrap gap-1.5">
          <Badge dot tone={shop.open ? 'success' : 'neutral'} label={open} />
          {shop.comesToYou && (
            <Badge tone="secondary" icon="bike" label={t('roadside.comesToYou')} />
          )}
          {shop.serviceRadiusKm === 0 && (
            <Badge tone="neutral" icon="shop" label={t('roadside.counterOnly')} />
          )}
        </View>
      </View>
    </Card>
  );
}

export const ShopRowSkeleton = () => <Skeleton height={112} radius={20} />;
