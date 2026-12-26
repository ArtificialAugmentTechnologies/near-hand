import { localityById } from '@app/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AreaPicker } from '@/components/features/roadside/AreaPicker';
import { CityMap, type MapMarker } from '@/components/features/roadside/CityMap';
import { ShopRow, ShopRowSkeleton } from '@/components/features/roadside/ShopRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Appear, Backdrop, Chip, EmptyState, ErrorState, Text } from '@/components/ui';
import { useShops } from '@/hooks/useCustomer';
import { useSession } from '@/store/session';
import { spacing } from '@/theme/tokens';

const FILTERS = ['all', 'open', 'comesToYou'] as const;
type Filter = (typeof FILTERS)[number];

export default function Shops() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const home = useSession((state) => state.user?.profiles.customer?.localityId ?? '');
  const [localityId, setLocalityId] = useState(home);
  const [filter, setFilter] = useState<Filter>('all');
  const { data = [], isPending, error, refetch } = useShops(localityId);

  const shown = data.filter(
    (shop) => filter === 'all' || (filter === 'open' ? shop.open : shop.comesToYou),
  );
  const centre = localityById(localityId)?.centre;
  const markers: MapMarker[] = [
    ...shown.slice(0, 8).map((shop): MapMarker => ({
      id: shop.id,
      at: shop.location,
      kind: 'shop',
      label: shop.name,
      onPress: () =>
        router.push({
          pathname: '/customer/shop/[id]',
          params: { id: shop.id, from: localityId },
        }),
    })),
    ...(centre ? [{ id: 'you', at: centre, kind: 'you' as const, label: t('shops.you') }] : []),
  ];
  // You, and the nearest few shops: close enough to tell apart.
  const fit = [...(centre ? [centre] : []), ...shown.slice(0, 4).map(({ location }) => location)];

  const header = (
    <View className="gap-4 pb-4">
      <Text variant="h1">{t('shops.title')}</Text>
      <AreaPicker value={localityId} onChange={setLocalityId} />
      <CityMap
        height={240}
        markers={markers}
        fit={fit}
        summary={t('shops.mapSummary', { number: shown.length })}
        showAreas
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing[2] }}
      >
        {FILTERS.map((value) => (
          <Chip
            key={value}
            label={t(`shops.filters.${value}`)}
            selected={filter === value}
            onPress={() => setFilter(value)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View className="flex-1" style={{ paddingTop: insets.top + spacing[4] }}>
      <Backdrop />
      <FlatList
        data={shown}
        keyExtractor={(shop) => shop.id}
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <ShopRow shop={item} from={localityId} />
          </Appear>
        )}
        ListHeaderComponent={header}
        contentContainerStyle={{
          paddingHorizontal: spacing[4],
          paddingBottom: bottom,
          gap: spacing[3],
        }}
        ListEmptyComponent={
          isPending ? (
            <View className="gap-3">
              <ShopRowSkeleton />
              <ShopRowSkeleton />
            </View>
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon="noResults"
              title={t('shops.emptyTitle')}
              body={t('shops.emptyBody')}
              actionLabel={t('shops.showAll')}
              onAction={() => setFilter('all')}
            />
          )
        }
      />
    </View>
  );
}
