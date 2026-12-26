import { localityById, nextStatus, type PartnerJob } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BillRow } from '@/components/features/business/BillRow';
import { CityMap } from '@/components/features/roadside/CityMap';
import { PaySheet } from '@/components/features/roadside/PaySheet';
import { ServiceIcon, useServiceName } from '@/components/features/roadside/ServiceParts';
import { StepTimeline } from '@/components/features/roadside/StepTimeline';
import { SuccessAnimation } from '@/components/features/SuccessAnimation';
import {
  Avatar,
  Button,
  Card,
  DistanceTag,
  EmptyState,
  ErrorState,
  InfoRow,
  RatingStars,
  Screen,
  showToast,
  Skeleton,
  StatusPill,
  Text,
} from '@/components/ui';
import { useAdvanceJob, usePartnerJob, useSettleJob } from '@/hooks/usePartner';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';

const back = () => (router.canGoBack() ? router.back() : router.replace('/partner/requests'));

export default function JobPage() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { job, isPending, error, refetch } = usePartnerJob(id);

  if (!job) {
    return (
      <Screen title={t('job.title')} onBack={back}>
        {isPending ? (
          <Skeleton height={320} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <EmptyState title={t('apiErrors.not_found')} />
        )}
      </Screen>
    );
  }
  return <Job job={job} />;
}

function Job({ job }: { job: PartnerJob }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const serviceName = useServiceName();
  const shop = useSession((state) => state.user?.profiles.partner);
  const advance = useAdvanceJob(job.id);
  const settle = useSettleJob(job.id);
  const [paying, setPaying] = useState(false);
  // After `accepted`, a job only ever moves on to one of these.
  const next = nextStatus(job.status) as 'onTheWay' | 'arrived' | 'fixing' | 'completed' | null;
  const amount = job.price + job.visitFee;
  const area = localityById(job.localityId);
  const home = shop && localityById(shop.localityId);
  const unpaid = job.payment?.status === 'pending';
  const working = next !== null;

  const footer = working ? (
    <Button
      hero
      icon={next === 'completed' ? 'success' : 'chevronRight'}
      label={t(`job.to.${next}`)}
      loading={advance.isPending}
      onPress={() => advance.mutate(undefined)}
    />
  ) : unpaid ? (
    <Button hero icon="pay" label={t('job.collect')} onPress={() => setPaying(true)} />
  ) : undefined;

  return (
    <Screen
      title={t(`job.status.${job.status}`)}
      subtitle={serviceName(job.serviceTypeId)}
      onBack={back}
      footer={footer}
    >
      {working && area && home && (
        <CityMap
          height={200}
          markers={[
            { id: 'shop', at: home.centre, kind: 'shop', label: shop?.shopName ?? '' },
            { id: 'rider', at: area.centre, kind: 'you', label: job.customerName },
          ]}
          route={{ from: home.centre, to: area.centre }}
          fit={[home.centre, area.centre]}
          summary={t('job.mapSummary', { name: job.customerName })}
        />
      )}

      {job.status === 'completed' && !unpaid && (
        <View className="items-center gap-1">
          <SuccessAnimation />
          {job.stars !== null && <RatingStars value={job.stars} />}
        </View>
      )}

      <Card>
        <View className="gap-4">
          <View className="flex-row items-center gap-3">
            <Avatar name={job.customerName} />
            <View className="flex-1 gap-0.5">
              <Text variant="h3">{job.customerName}</Text>
              <DistanceTag metres={job.distanceM} />
            </View>
            <ServiceIcon serviceTypeId={job.serviceTypeId} size={40} />
          </View>
          <InfoRow icon="pin" label={t('request.where')}>
            {job.landmark
              ? `${job.landmark}, ${area?.name[locale] ?? ''}`
              : (area?.name[locale] ?? '')}
          </InfoRow>
          <InfoRow icon="bike" label={t('request.vehicle')}>
            {`${job.vehicle.number} · ${job.vehicle.model}`}
          </InfoRow>
        </View>
      </Card>

      <Card>
        <View className="gap-2">
          <BillRow label={serviceName(job.serviceTypeId)} value={job.price} />
          <BillRow label={t('roadside.visitFee')} value={job.visitFee} />
          <View className="border-t border-border pt-2">
            <BillRow strong label={t('job.toCollect')} value={amount} />
          </View>
          {job.payment && (
            <>
              <BillRow label={t('job.fee')} value={-job.payment.fee} />
              <BillRow strong label={t('job.kept')} value={job.payment.kept} />
              <View className="flex-row flex-wrap items-center gap-2 pt-1">
                <StatusPill status={job.payment.status} />
                {job.payment.method && (
                  <Text variant="caption" color="textSecondary">
                    {t('track.paidBy', { method: t(`roadside.${job.payment.method}`) })}
                  </Text>
                )}
              </View>
            </>
          )}
        </View>
      </Card>

      <View className="gap-3">
        <Text variant="h3">{t('track.progress')}</Text>
        <StepTimeline status={job.status} history={job.history} />
      </View>

      <PaySheet
        open={paying}
        onClose={() => setPaying(false)}
        title={t('job.howPaid')}
        amount={amount}
        saving={settle.isPending}
        onChoose={(method) =>
          settle.mutate(method, {
            onSuccess: () => {
              setPaying(false);
              showToast(t('job.settled'), 'success');
            },
          })
        }
      />
    </Screen>
  );
}
