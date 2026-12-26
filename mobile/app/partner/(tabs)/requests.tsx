import { isActive } from '@app/shared';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { PromoCarousel, useBanners } from '@/components/art';
import { JobRow } from '@/components/features/roadside/JobRow';
import { PartnerHero } from '@/components/features/roadside/PartnerHero';
import { ShopRowSkeleton } from '@/components/features/roadside/ShopRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Appear, EmptyState, ErrorState, Page, Text } from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { usePartnerJobs, usePartnerSummary } from '@/hooks/usePartner';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const HERO_VISIBLE = 200;

export default function Requests() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const bottom = useTabBarSpace();
  const client = useQueryClient();
  const focused = useIsFocused();
  const [overHero, setOverHero] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { data: summary } = usePartnerSummary();
  const { data: jobs = [], isPending, error, refetch } = usePartnerJobs();
  const banners = useBanners('partner');

  const waiting = jobs.filter(({ status }) => status === 'requested');
  const current = jobs.filter(({ status }) => status !== 'requested' && isActive(status));
  const recent = jobs.filter(({ status }) => !isActive(status)).slice(0, 5);

  // A new call-out takes over the screen, like a phone call, so it isn't missed.
  const seen = useRef(new Set<string>());
  const first = waiting[0]?.id;
  useEffect(() => {
    if (!first || seen.current.has(first) || !focused) return;
    seen.current.add(first);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    router.push({ pathname: '/partner/incoming/[id]', params: { id: first } });
  }, [first, focused]);

  const refresh = async () => {
    setRefreshing(true);
    await client.invalidateQueries({ queryKey: ['partner'] });
    setRefreshing(false);
  };

  return (
    <Page>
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
        <PartnerHero summary={summary} />

        {summary?.online && USE_MOCK_API && (
          <View className="px-4">
            <Text variant="caption" color="infoText">
              {t('partner.testRequests')}
            </Text>
          </View>
        )}

        {(waiting.length > 0 || current.length > 0) && (
          <View className="gap-3 px-4">
            <Text variant="h2">{t('partner.now')}</Text>
            {[...waiting, ...current].map((job, index) => (
              <Appear key={job.id} index={index}>
                <JobRow job={job} />
              </Appear>
            ))}
          </View>
        )}

        {summary?.online && waiting.length === 0 && current.length === 0 && (
          <View className="px-4">
            <EmptyState
              icon="hourglass"
              title={t('partner.waiting')}
              body={t('partner.waitingBody')}
            />
          </View>
        )}

        <PromoCarousel banners={banners} />

        <View className="gap-3 px-4">
          <Text variant="h2">{t('partner.recent')}</Text>
          {isPending ? (
            <>
              <ShopRowSkeleton />
              <ShopRowSkeleton />
            </>
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : recent.length === 0 ? (
            <EmptyState
              icon="wrench"
              title={t('partner.emptyTitle')}
              body={t('partner.emptyBody')}
            />
          ) : (
            recent.map((job, index) => (
              <Appear key={job.id} index={index}>
                <JobRow job={job} />
              </Appear>
            ))
          )}
        </View>
      </ScrollView>
    </Page>
  );
}
