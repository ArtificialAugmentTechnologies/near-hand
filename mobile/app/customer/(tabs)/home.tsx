import { SERVICE_TYPES } from '@app/shared';
import { useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { PromoCarousel, useBanners } from '@/components/art';
import { ActiveRequestCard } from '@/components/features/roadside/ActiveRequestCard';
import { CustomerHero } from '@/components/features/roadside/CustomerHero';
import { lowestPrice, ServiceTile } from '@/components/features/roadside/ServiceParts';
import { ShopRow, ShopRowSkeleton } from '@/components/features/roadside/ShopRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Appear, Button, ErrorState, Page, Text } from '@/components/ui';
import { useActiveRequest, useShops } from '@/hooks/useCustomer';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const HERO_VISIBLE = 240;

export default function CustomerHome() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const bottom = useTabBarSpace();
  const client = useQueryClient();
  const focused = useIsFocused();
  const [overHero, setOverHero] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const active = useActiveRequest();
  const shops = useShops();
  const nearest = shops.data?.slice(0, 3) ?? [];
  const banners = useBanners('customer');

  const refresh = async () => {
    setRefreshing(true);
    await client.invalidateQueries({ queryKey: ['customer'] });
    setRefreshing(false);
  };

  return (
    <Page>
      {/* White clock and battery only while the indigo header is behind them. */}
      {focused && overHero && <StatusBar style="light" />}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: bottom, gap: spacing[6] }}
        showsVerticalScrollIndicator={false}
        onScroll={({ nativeEvent }) => setOverHero(nativeEvent.contentOffset.y < HERO_VISIBLE)}
        scrollEventThrottle={64}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <CustomerHero busy={!!active} />

        {active && (
          <View className="px-4">
            <Appear>
              <ActiveRequestCard request={active} />
            </Appear>
          </View>
        )}

        <PromoCarousel banners={banners} />

        <View className="gap-3 px-4">
          <Text variant="h2">{t('customer.whatsWrong')}</Text>
          <View className="flex-row flex-wrap gap-3">
            {SERVICE_TYPES.map((service) => (
              <ServiceTile
                key={service.id}
                service={service}
                price={lowestPrice(shops.data, service)}
                onPress={() =>
                  active
                    ? router.push({ pathname: '/customer/track/[id]', params: { id: active.id } })
                    : router.push({
                        pathname: '/customer/request',
                        params: { service: service.id },
                      })
                }
              />
            ))}
          </View>
        </View>

        <View className="gap-3 px-4">
          <View className="flex-row items-center justify-between">
            <Text variant="h2">{t('customer.nearbyShops')}</Text>
            <Button
              compact
              variant="ghost"
              label={t('customer.seeAll')}
              onPress={() => router.navigate('/customer/shops')}
            />
          </View>
          {shops.isPending ? (
            <>
              <ShopRowSkeleton />
              <ShopRowSkeleton />
            </>
          ) : shops.error ? (
            <ErrorState error={shops.error} onRetry={() => void shops.refetch()} />
          ) : (
            nearest.map((shop, index) => (
              <Appear key={shop.id} index={index}>
                <ShopRow shop={shop} />
              </Appear>
            ))
          )}
        </View>
      </ScrollView>
    </Page>
  );
}
