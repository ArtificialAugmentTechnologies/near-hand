import { localityById, SERVICE_TYPES, type ServiceType, type ShopCard } from '@app/shared';
import { useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PromoCarousel, useBanners } from '@/components/art';
import { ActiveBookingBar } from '@/components/features/roadside/ActiveBookingBar';
import { CategoryTile } from '@/components/features/roadside/CategoryTile';
import { CustomerHero } from '@/components/features/roadside/CustomerHero';
import {
  byOpenThenNear,
  ProviderCard,
  ProviderCardSkeleton,
} from '@/components/features/roadside/ProviderCard';
import { lowestPrice } from '@/components/features/roadside/ServiceParts';
import { useTabBarSpace } from '@/components/features/TabBar';
import {
  Appear,
  Button,
  Content,
  EmptyState,
  ErrorState,
  Page,
  SearchBar,
  Text,
} from '@/components/ui';
import { useActiveRequest, useShops } from '@/hooks/useCustomer';
import { useLayout } from '@/hooks/useLayout';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const SEARCH_HEIGHT = 52;
/** How far the search bar reaches up into the header. */
const OVERLAP = SEARCH_HEIGHT / 2 + spacing[1];
/** Room around the search bar once it is pinned to the top. */
const SEARCH_PAD = spacing[2];
/** Height of the pinned booking bar, so the end of the list can scroll clear of it. */
const BOOKING_BAR = 72;

export default function CustomerHome() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors, glass, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const client = useQueryClient();
  const focused = useIsFocused();
  const { width, contentWidth, tileColumns, cardColumns } = useLayout();

  const homeArea = useSession((state) => state.user?.profiles.customer?.localityId ?? '');
  const [pickedArea, setPickedArea] = useState<string>();
  const area = pickedArea ?? homeArea;
  const shops = useShops(area);
  const active = useActiveRequest();
  const banners = useBanners('customer');

  const [query, setQuery] = useState('');
  const [heroHeight, setHeroHeight] = useState(0);
  const [stuck, setStuck] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const nearest = useMemo(
    () => [...(shops.data ?? [])].sort(byOpenThenNear).slice(0, cardColumns === 1 ? 3 : cardColumns * 2),
    [shops.data, cardColumns],
  );

  const refresh = async () => {
    setRefreshing(true);
    await client.invalidateQueries({ queryKey: ['customer'] });
    setRefreshing(false);
  };

  const openService = (service: ServiceType) =>
    active
      ? router.push({ pathname: '/customer/track/[id]', params: { id: active.id } })
      : router.push({ pathname: '/customer/request', params: { service: service.id } });

  const tileWidth = (contentWidth - spacing[3] * (tileColumns - 1)) / tileColumns;
  const cardWidth = (contentWidth - spacing[3] * (cardColumns - 1)) / cardColumns;

  const serviceGrid = (services: readonly ServiceType[]) => (
    <View className="flex-row flex-wrap gap-3">
      {services.map((service) => (
        <View key={service.id} style={{ width: tileWidth }}>
          <CategoryTile
            service={service}
            price={lowestPrice(shops.data, service)}
            onPress={() => openService(service)}
          />
        </View>
      ))}
    </View>
  );

  const shopGrid = (list: readonly ShopCard[]) => (
    <View className="flex-row flex-wrap gap-3">
      {list.map((shop, index) => (
        <View key={shop.id} style={{ width: cardWidth }}>
          <Appear index={index}>
            <ProviderCard shop={shop} />
          </Appear>
        </View>
      ))}
    </View>
  );

  return (
    <Page>
      {/* White clock and battery only while the indigo header is behind them. */}
      {focused && !stuck && <StatusBar style="light" />}
      <ScrollView
        className="flex-1"
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottom + (active ? BOOKING_BAR : 0) }}
        showsVerticalScrollIndicator={false}
        onScroll={({ nativeEvent }) =>
          setStuck(
            heroHeight > 0 &&
              nativeEvent.contentOffset.y >= heroHeight - OVERLAP - insets.top - SEARCH_PAD,
          )
        }
        scrollEventThrottle={32}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* The header tucks under the search bar; the overlap lives here so the bar can pin cleanly. */}
        <View
          onLayout={(event) => setHeroHeight(event.nativeEvent.layout.height)}
          style={{ marginBottom: -(OVERLAP + insets.top + SEARCH_PAD) }}
        >
          <CustomerHero area={area} onAreaChange={setPickedArea} overlap={OVERLAP} />
        </View>

        {/* Pinned once scrolled to: reaches up under the status bar, solid only when stuck. */}
        <View
          style={{
            paddingTop: insets.top + SEARCH_PAD,
            paddingBottom: SEARCH_PAD,
            backgroundColor: stuck ? glass.bar : 'transparent',
            boxShadow: stuck ? shadows.card : undefined,
          }}
        >
          <Content>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder={t('customer.searchPlaceholder')}
              label={t('customer.searchLabel')}
            />
          </Content>
        </View>

        <View style={{ gap: spacing[6], paddingTop: spacing[4] }}>
          {query.trim() !== '' ? (
            <Content>
              <SearchResults
                query={query.trim()}
                shops={shops.data ?? []}
                locale={locale}
                serviceGrid={serviceGrid}
                shopGrid={shopGrid}
                onClear={() => setQuery('')}
              />
            </Content>
          ) : (
            <>
              <Content style={{ gap: spacing[3] }}>
                <Text variant="h2">{t('customer.whatsWrong')}</Text>
                {serviceGrid(SERVICE_TYPES)}
              </Content>

              {/* Full width so card shadows aren't cut off; the inset lines the cards up with the page. */}
              <PromoCarousel banners={banners} inset={(width - contentWidth) / 2} />

              <Content style={{ gap: spacing[3] }}>
                <SectionTitle
                  title={t('customer.nearbyShops')}
                  action={
                    <Button
                      compact
                      variant="ghost"
                      label={t('customer.seeAll')}
                      onPress={() => router.navigate('/customer/shops')}
                    />
                  }
                />
                {shops.isPending ? (
                  <View className="flex-row flex-wrap gap-3">
                    {Array.from({ length: Math.max(2, cardColumns) }, (_, index) => (
                      <View key={index} style={{ width: cardWidth }}>
                        <ProviderCardSkeleton />
                      </View>
                    ))}
                  </View>
                ) : shops.error ? (
                  <ErrorState error={shops.error} onRetry={() => void shops.refetch()} />
                ) : nearest.length === 0 ? (
                  <EmptyState
                    icon="shop"
                    title={t('customer.noShopsTitle', {
                      area: localityById(area)?.name[locale] ?? '',
                    })}
                    body={t('customer.noShopsBody')}
                    actionLabel={t('customer.getHelp')}
                    onAction={() => router.push('/customer/request')}
                  />
                ) : (
                  shopGrid(nearest)
                )}
              </Content>
            </>
          )}
        </View>
      </ScrollView>

      {/* Clears the tab bar and its raised middle button. */}
      {active && <ActiveBookingBar request={active} bottom={bottom - spacing[1]} />}
    </Page>
  );
}

function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View className="min-h-[44px] flex-row items-center justify-between gap-2">
      <Text variant="h2" style={{ flexShrink: 1 }}>
        {title}
      </Text>
      {action}
    </View>
  );
}

interface SearchResultsProps {
  query: string;
  shops: readonly ShopCard[];
  locale: ReturnType<typeof useLocale>;
  serviceGrid: (services: readonly ServiceType[]) => ReactNode;
  shopGrid: (shops: readonly ShopCard[]) => ReactNode;
  onClear: () => void;
}

/** Services and shops whose names contain what was typed, in the app's language or in English. */
function SearchResults({ query, shops, locale, serviceGrid, shopGrid, onClear }: SearchResultsProps) {
  const { t } = useTranslation();
  const needle = query.toLocaleLowerCase();
  const has = (text: string) => text.toLocaleLowerCase().includes(needle);

  const services = SERVICE_TYPES.filter(({ name }) => has(name[locale]) || has(name.en));
  const matchedIds = new Set(services.map(({ id }) => id));
  const matchedShops = [...shops]
    .filter(
      (shop) =>
        has(shop.name) ||
        has(shop.address) ||
        shop.services.some(({ serviceTypeId }) => matchedIds.has(serviceTypeId)),
    )
    .sort(byOpenThenNear);

  if (services.length === 0 && matchedShops.length === 0) {
    return (
      <EmptyState
        title={t('customer.noResultsTitle', { query })}
        body={t('customer.noResultsBody')}
        actionLabel={t('customer.clearSearch')}
        onAction={onClear}
      />
    );
  }

  return (
    <View style={{ gap: spacing[6] }} accessibilityLiveRegion="polite">
      {services.length > 0 && (
        <View style={{ gap: spacing[3] }}>
          <SectionTitle title={t('customer.services')} />
          {serviceGrid(services)}
        </View>
      )}
      {matchedShops.length > 0 && (
        <View style={{ gap: spacing[3] }}>
          <SectionTitle title={t('customer.shops')} />
          {shopGrid(matchedShops)}
        </View>
      )}
    </View>
  );
}
