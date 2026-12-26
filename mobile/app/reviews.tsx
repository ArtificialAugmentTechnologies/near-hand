import type { Review } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Appear,
  Avatar,
  Card,
  EmptyState,
  ErrorState,
  Icon,
  ProgressBar,
  Screen,
  Skeleton,
  Text,
} from '@/components/ui';
import { useReviews } from '@/hooks/useAccount';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';
import { radii } from '@/theme/tokens';

const STARS = [5, 4, 3, 2, 1] as const;

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <View className="flex-row gap-0.5" aria-hidden>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name="star"
          size={size}
          color={star <= Math.round(value) ? 'accent' : 'borderStrong'}
          filled={star <= Math.round(value)}
        />
      ))}
    </View>
  );
}

function ReviewCard({ review, now }: { review: Review; now: number }) {
  const { t } = useTranslation();
  const { ago } = useDateText();
  return (
    <Card>
      <View
        className="gap-2"
        accessible
        accessibilityLabel={`${review.author}, ${t('common.rating', { value: review.stars })}, ${review.text}`}
      >
        <View className="flex-row items-center gap-3">
          <Avatar name={review.author} size="sm" />
          <View className="flex-1">
            <Text variant="bodyStrong" numberOfLines={1}>
              {review.author}
            </Text>
            <Text variant="caption" color="textSecondary">
              {ago(review.at, now)}
            </Text>
          </View>
          <Stars value={review.stars} size={14} />
        </View>
        <Text>{review.text}</Text>
      </View>
    </Card>
  );
}

export default function Reviews() {
  const { t } = useTranslation();
  const now = useNow(60_000);
  const { data, isPending, error, refetch } = useReviews();

  return (
    <Screen
      title={t('reviews.title')}
      subtitle={t('reviews.subtitle')}
      onBack={() => router.back()}
    >
      {isPending ? (
        <>
          <Skeleton height={150} radius={radii.xl} />
          <Skeleton height={96} radius={radii.lg} />
        </>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.count === 0 ? (
        <EmptyState icon="star" title={t('reviews.empty')} body={t('reviews.emptyBody')} />
      ) : (
        <>
          <Card>
            <View className="flex-row items-center gap-5">
              <View
                className="items-center gap-1"
                accessible
                accessibilityLabel={`${t('common.rating', { value: data.average.toFixed(1) })}, ${t('reviews.count', { count: data.count })}`}
              >
                <Text variant="display" tabular style={{ fontSize: 44, lineHeight: 52 }}>
                  {data.average.toFixed(1)}
                </Text>
                <Stars value={data.average} />
                <Text variant="caption" color="textSecondary">
                  {t('reviews.count', { count: data.count })}
                </Text>
              </View>
              <View className="flex-1 gap-1.5">
                {STARS.map((stars, index) => {
                  const count = data.breakdown[index] ?? 0;
                  return (
                    <View
                      key={stars}
                      className="flex-row items-center gap-2"
                      accessible
                      accessibilityLabel={t('reviews.starsLabel', { stars, count })}
                    >
                      <Text variant="caption" tabular style={{ width: 10 }}>
                        {stars}
                      </Text>
                      <View className="flex-1">
                        <ProgressBar value={count / data.count} tone="warning" />
                      </View>
                      <Text variant="caption" color="textSecondary" tabular style={{ width: 16 }}>
                        {count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </Card>
          <View className="gap-3">
            {data.reviews.map((review, index) => (
              <Appear key={review.id} index={index}>
                <ReviewCard review={review} now={now} />
              </Appear>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
