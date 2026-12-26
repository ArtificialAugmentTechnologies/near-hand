import { earningFor, formatRupees, localityById, RESPOND_SECONDS } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ServiceIcon, useServiceName } from '@/components/features/roadside/ServiceParts';
import {
  Avatar,
  Button,
  Card,
  DistanceTag,
  EmptyState,
  InfoRow,
  Ring,
  Screen,
  Skeleton,
  Text,
} from '@/components/ui';
import { useNow } from '@/hooks/useNow';
import { usePartnerJob, useRespondToJob } from '@/hooks/usePartner';
import { useLocale } from '@/i18n';

const close = () => (router.canGoBack() ? router.back() : router.replace('/partner/requests'));

export default function Incoming() {
  const { t } = useTranslation();
  const locale = useLocale();
  const serviceName = useServiceName();
  const now = useNow(1000);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { job, isPending } = usePartnerJob(id);
  const respond = useRespondToJob(id);

  const left = job?.respondBy
    ? Math.max(0, Math.ceil((Date.parse(job.respondBy) - now) / 1000))
    : 0;
  // Answered here: the screen is on its way out, so don't flash "gone" first.
  if (respond.isSuccess) return null;
  // Gone from the list (declined, missed) or already answered.
  if (!job || job.status !== 'requested' || left === 0) {
    return (
      <Screen title={t('incoming.title')} onBack={close}>
        {isPending ? (
          <Skeleton height={320} />
        ) : (
          <EmptyState
            icon="hourglass"
            title={t('incoming.gone')}
            body={t('incoming.goneBody')}
            actionLabel={t('common.goHome')}
            onAction={close}
          />
        )}
      </Screen>
    );
  }

  const amount = job.price + job.visitFee;
  const area = localityById(job.localityId)?.name[locale] ?? '';

  return (
    <Screen
      title={t('incoming.title')}
      subtitle={serviceName(job.serviceTypeId)}
      onBack={close}
      footer={
        <>
          <Button
            hero
            icon="check"
            label={t('incoming.accept')}
            loading={respond.isPending && respond.variables === true}
            disabled={respond.isPending}
            onPress={() =>
              respond.mutate(true, {
                onSuccess: () =>
                  router.replace({ pathname: '/partner/job/[id]', params: { id: job.id } }),
              })
            }
          />
          <Button
            variant="ghost"
            label={t('incoming.decline')}
            disabled={respond.isPending}
            onPress={() => respond.mutate(false, { onSuccess: close })}
          />
        </>
      }
    >
      <View className="items-center gap-3">
        <Ring size={184} stroke={12} value={left / RESPOND_SECONDS}>
          <ServiceIcon serviceTypeId={job.serviceTypeId} size={64} />
        </Ring>
        <Text
          variant="h3"
          tabular
          color={left <= 15 ? 'errorText' : 'textPrimary'}
          accessibilityRole="timer"
          accessibilityLiveRegion={left <= 15 ? 'polite' : 'none'}
        >
          {t('incoming.timeLeft', { seconds: left })}
        </Text>
      </View>

      <Card>
        <View className="gap-4">
          <View className="flex-row items-center gap-3">
            <Avatar name={job.customerName} />
            <View className="flex-1 gap-0.5">
              <Text variant="h3">{job.customerName}</Text>
              <DistanceTag metres={job.distanceM} />
            </View>
            <View className="items-end">
              <Text variant="caption" color="textSecondary">
                {t('incoming.collect')}
              </Text>
              <Text variant="priceLarge" color="accentText" tabular>
                {formatRupees(amount)}
              </Text>
            </View>
          </View>
          <InfoRow icon="pin" label={t('request.where')}>
            {job.landmark ? `${job.landmark}, ${area}` : area}
          </InfoRow>
          <InfoRow icon="bike" label={t('request.vehicle')}>
            {`${job.vehicle.number} · ${job.vehicle.model}`}
          </InfoRow>
        </View>
      </Card>
      <Text variant="caption" color="textSecondary">
        {t('incoming.youKeep', { amount: formatRupees(earningFor(amount).kept) })}
      </Text>
    </Screen>
  );
}
