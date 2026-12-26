import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RequestRow } from '@/components/features/roadside/RequestRow';
import { ShopRowSkeleton } from '@/components/features/roadside/ShopRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Appear, Backdrop, EmptyState, ErrorState, Text } from '@/components/ui';
import { useRequests } from '@/hooks/useCustomer';
import { spacing } from '@/theme/tokens';

export default function Activity() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const { data = [], isPending, error, refetch } = useRequests();

  return (
    <View className="flex-1" style={{ paddingTop: insets.top + spacing[4] }}>
      <Backdrop />
      <FlatList
        data={data}
        keyExtractor={(request) => request.id}
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <RequestRow request={item} />
          </Appear>
        )}
        ListHeaderComponent={
          <View className="pb-4">
            <Text variant="h1">{t('activity.title')}</Text>
          </View>
        }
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
              icon="history"
              title={t('activity.emptyTitle')}
              body={t('activity.emptyBody')}
              actionLabel={t('customer.getHelp')}
              onAction={() => router.push('/customer/request')}
            />
          )
        }
      />
    </View>
  );
}
