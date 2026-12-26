import { DEFAULT_COMMISSION_RATE, formatRupees } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { JobRow } from '@/components/features/roadside/JobRow';
import { ShopRowSkeleton } from '@/components/features/roadside/ShopRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Appear, Backdrop, Card, EmptyState, ErrorState, RatingStars, Text } from '@/components/ui';
import { usePartnerJobs, usePartnerSummary } from '@/hooks/usePartner';
import { spacing } from '@/theme/tokens';

export default function PartnerEarnings() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const { data: summary } = usePartnerSummary();
  const { data: jobs = [], isPending, error, refetch } = usePartnerJobs();
  const done = jobs.filter(({ status }) => status === 'completed');

  const header = (
    <View className="gap-4 pb-4">
      <Text variant="h1">{t('tabs.earnings')}</Text>
      <View className="flex-row gap-3">
        <Stat
          label={t('partner.earnedToday')}
          value={summary && formatRupees(summary.earnedToday)}
        />
        <Stat
          label={t('earnings.last30')}
          value={summary && formatRupees(summary.earnedLast30Days)}
        />
      </View>
      {summary && summary.ratingCount > 0 && (
        <Card>
          <View className="flex-row items-center justify-between gap-3">
            <Text variant="bodyStrong">{t('partner.ridersRate')}</Text>
            <RatingStars value={summary.rating} count={summary.ratingCount} />
          </View>
        </Card>
      )}
      <Text variant="caption" color="textSecondary">
        {t('partner.feeNote', { percent: Math.round(DEFAULT_COMMISSION_RATE * 100) })}
      </Text>
      <Text variant="h2">{t('partner.history')}</Text>
    </View>
  );

  return (
    <View className="flex-1" style={{ paddingTop: insets.top + spacing[4] }}>
      <Backdrop />
      <FlatList
        data={done}
        keyExtractor={(job) => job.id}
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <JobRow job={item} />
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
            <ShopRowSkeleton />
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon="wallet"
              title={t('partner.emptyTitle')}
              body={t('partner.emptyBody')}
            />
          )
        }
      />
    </View>
  );
}

const Stat = ({ label, value = '–' }: { label: string; value?: string }) => (
  <View className="flex-1 gap-1 rounded-lg border border-glassEdge bg-glass p-4">
    <Text variant="priceLarge" color="accentText" tabular>
      {value}
    </Text>
    <Text variant="caption" color="textSecondary">
      {label}
    </Text>
  </View>
);
