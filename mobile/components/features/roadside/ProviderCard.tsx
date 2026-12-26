import { formatRupees, type ShopCard } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Badge,
  Card,
  DistanceTag,
  Icon,
  RatingBadge,
  Skeleton,
  Text,
  VerifiedBadge,
} from '@/components/ui';

const PUNCTURE_SERVICES = ['tube_puncture', 'tubeless_puncture'];

/**
 * The price riders compare shops by: the cheapest puncture fix. Air fill is far cheaper, so a plain
 * "from" price would make every shop look like ₹10. Falls back to the cheapest service.
 */
export function startingPrice(shop: ShopCard) {
  const punctures = shop.services.filter((s) => PUNCTURE_SERVICES.includes(s.serviceTypeId));
  const pool = punctures.length > 0 ? punctures : shop.services;
  return {
    price: Math.min(...pool.map((service) => service.price)),
    isPuncture: punctures.length > 0,
  };
}

/** Open shops first, then nearest: a closed shop next door helps no one. */
export const byOpenThenNear = (a: ShopCard, b: ShopCard) =>
  Number(b.open) - Number(a.open) || a.distanceM - b.distanceM;

/** A nearby shop: who they are, how far, how they're rated, and what a puncture costs there. */
export function ProviderCard({ shop }: { shop: ShopCard }) {
  const { t } = useTranslation();
  const { price, isPuncture } = startingPrice(shop);
  const priceLabel = isPuncture ? t('customer.punctureFrom') : t('roadside.fromLabel');
  const open = t(shop.open ? 'roadside.open' : 'roadside.closed');

  return (
    <Card
      accessibilityLabel={`${shop.name}, ${open}, ${priceLabel} ${formatRupees(price)}`}
      onPress={() => router.push({ pathname: '/customer/shop/[id]', params: { id: shop.id } })}
    >
      <View className="gap-3">
        <View className="flex-row gap-3">
          <View
            className={`h-14 w-14 items-center justify-center rounded-md ${
              shop.open ? 'bg-secondarySoft' : 'bg-surfaceAlt'
            }`}
          >
            <Icon name="shop" size={26} color={shop.open ? 'secondaryText' : 'textSecondary'} />
          </View>
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-1.5">
              <Text variant="h3" numberOfLines={1} style={{ flexShrink: 1 }}>
                {shop.name}
              </Text>
              {shop.verified && <VerifiedBadge compact />}
            </View>
            <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
              <RatingBadge value={shop.rating} count={shop.ratingCount} />
              <DistanceTag metres={shop.distanceM} />
            </View>
          </View>
        </View>
        <View className="flex-row items-end justify-between gap-2">
          <View className="flex-1 flex-row flex-wrap gap-1.5">
            <Badge dot tone={shop.open ? 'success' : 'neutral'} label={open} />
            {shop.comesToYou && (
              <Badge tone="secondary" icon="bike" label={t('roadside.comesToYou')} />
            )}
          </View>
          <View className="items-end">
            <Text variant="caption" color="textSecondary">
              {priceLabel}
            </Text>
            <Text variant="price" color="accentText" tabular>
              {formatRupees(price)}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

export const ProviderCardSkeleton = () => <Skeleton height={132} radius={24} />;
