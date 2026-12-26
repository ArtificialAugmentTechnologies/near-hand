import {
  canCancel,
  formatRupees,
  isActive,
  positionOnRoute,
  type LatLng,
  type ServiceRequest,
} from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BillRow } from '@/components/features/business/BillRow';
import { useRequestHeadline } from '@/components/features/roadside/ActiveRequestCard';
import { CityMap, type MapMarker } from '@/components/features/roadside/CityMap';
import { PaySheet } from '@/components/features/roadside/PaySheet';
import { SearchingPulse } from '@/components/features/roadside/SearchingPulse';
import { ServiceIcon, useServiceName } from '@/components/features/roadside/ServiceParts';
import { StepTimeline } from '@/components/features/roadside/StepTimeline';
import { StarSheet } from '@/components/features/StarSheet';
import { SuccessAnimation } from '@/components/features/SuccessAnimation';
import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ErrorState,
  InfoRow,
  RatingStars,
  Screen,
  showToast,
  Skeleton,
  StatusPill,
  Text,
  VerifiedBadge,
} from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { useCancelRequest, usePayRequest, useRateMechanic, useRequest } from '@/hooks/useCustomer';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';

const back = () => (router.canGoBack() ? router.back() : router.replace('/customer/home'));

export default function Track() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { request, isPending, error, refetch } = useRequest(id);

  if (!request) {
    return (
      <Screen title={t('track.title')} onBack={back}>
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
  return <Tracking request={request} />;
}

/** Just beside the rider, so both pins show once the mechanic has arrived. */
const beside = ({ lat, lng }: LatLng): LatLng => ({ lat: lat + 0.0006, lng: lng + 0.0006 });

function Tracking({ request }: { request: ServiceRequest }) {
  const { t } = useTranslation();
  const now = useNow(1000);
  const headline = useRequestHeadline()(request);
  const cancel = useCancelRequest(request.id);
  const [sheet, setSheet] = useState<'cancel' | 'pay' | 'rate' | null>(null);
  const { status, shop, route, location } = request;
  const going = isActive(status);

  const mechanicAt =
    !shop || status === 'cancelled'
      ? null
      : status === 'accepted'
        ? shop.location
        : status === 'onTheWay' && route
          ? positionOnRoute(route, now)
          : beside(location);
  const markers: MapMarker[] = [
    { id: 'you', at: location, kind: 'you', label: t('shops.you') },
    ...(mechanicAt && going
      ? [
          {
            id: 'mechanic',
            at: mechanicAt,
            kind: 'mechanic' as const,
            label: shop?.ownerName ?? '',
          },
        ]
      : []),
  ];

  return (
    <Screen
      title={headline.title}
      subtitle={headline.body}
      onBack={back}
      footer={<Footer request={request} onSheet={setSheet} />}
    >
      {status === 'requested' ? (
        <View className="items-center gap-4 py-4">
          <SearchingPulse />
        </View>
      ) : (
        going && (
          <CityMap
            height={260}
            markers={markers}
            route={status === 'onTheWay' && route ? route : undefined}
            fit={shop ? [location, shop.location] : [location]}
            summary={headline.body}
          />
        )
      )}

      {status === 'completed' && <Done request={request} />}

      {going && USE_MOCK_API && (
        <Text variant="caption" color="infoText">
          {t('track.testFast')}
        </Text>
      )}

      {shop && <MechanicCard request={request} />}

      <Details request={request} />

      <BottomSheet
        open={sheet === 'cancel'}
        onClose={() => setSheet(null)}
        title={t('track.cancelTitle')}
      >
        <Text color="textSecondary">{t('track.cancelBody')}</Text>
        <Button
          variant="danger"
          label={t('track.cancel')}
          loading={cancel.isPending}
          onPress={() =>
            cancel.mutate(undefined, {
              onSuccess: () => {
                setSheet(null);
                showToast(t('track.cancelled'), 'info');
              },
            })
          }
        />
        <Button variant="ghost" label={t('track.keep')} onPress={() => setSheet(null)} />
      </BottomSheet>
      <PayAndRate request={request} sheet={sheet} onSheet={setSheet} />
    </Screen>
  );
}

function Footer({
  request,
  onSheet,
}: {
  request: ServiceRequest;
  onSheet: (sheet: 'cancel' | 'pay' | 'rate') => void;
}) {
  const { t } = useTranslation();
  const { status, payment, stars, shop } = request;

  if (payment?.status === 'pending') {
    return (
      <Button
        hero
        label={t('track.pay', { amount: formatRupees(payment.amount) })}
        onPress={() => onSheet('pay')}
      />
    );
  }
  if (status === 'completed' && stars === null && shop) {
    return (
      <Button
        hero
        icon="star"
        label={t('track.rate', { name: shop.ownerName })}
        onPress={() => onSheet('rate')}
      />
    );
  }
  if (canCancel(status)) {
    return <Button variant="ghost" label={t('track.cancel')} onPress={() => onSheet('cancel')} />;
  }
  if (!isActive(status)) {
    return (
      <Button
        variant="secondary"
        icon="wrench"
        label={t('track.again')}
        onPress={() =>
          router.replace({
            pathname: '/customer/request',
            params: { service: request.serviceTypeId },
          })
        }
      />
    );
  }
  return null;
}

function PayAndRate({
  request,
  sheet,
  onSheet,
}: {
  request: ServiceRequest;
  sheet: string | null;
  onSheet: (sheet: 'rate' | null) => void;
}) {
  const { t } = useTranslation();
  const pay = usePayRequest(request.id);
  const rate = useRateMechanic(request.id);
  const name = request.shop?.ownerName ?? '';

  return (
    <>
      <PaySheet
        open={sheet === 'pay'}
        onClose={() => onSheet(null)}
        title={t('track.payTitle')}
        amount={request.payment?.amount ?? 0}
        saving={pay.isPending}
        onChoose={(method) =>
          pay.mutate(method, {
            // Straight on to rating, while the job is fresh in their mind.
            onSuccess: () => onSheet(request.stars === null ? 'rate' : null),
          })
        }
      />
      <StarSheet
        open={sheet === 'rate'}
        onClose={() => onSheet(null)}
        name={name}
        saving={rate.isPending}
        onRate={(stars) =>
          rate.mutate(stars, {
            onSuccess: () => {
              onSheet(null);
              showToast(t('rate.thanks'), 'success');
            },
          })
        }
      />
    </>
  );
}

function MechanicCard({ request: { shop } }: { request: ServiceRequest }) {
  const { t } = useTranslation();
  if (!shop) return null;
  return (
    <Card>
      <View className="flex-row items-center gap-3">
        <Avatar name={shop.ownerName} />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-1.5">
            <Text variant="h3" style={{ flexShrink: 1 }}>
              {shop.ownerName}
            </Text>
            {shop.verified && <VerifiedBadge compact />}
          </View>
          <Text variant="label" color="textSecondary">
            {shop.name}
          </Text>
          <RatingStars value={shop.rating} count={shop.ratingCount} />
        </View>
        <Button
          compact
          variant="secondary"
          icon="shop"
          label={t('track.shop')}
          onPress={() => router.push({ pathname: '/customer/shop/[id]', params: { id: shop.id } })}
        />
      </View>
    </Card>
  );
}

function Done({ request }: { request: ServiceRequest }) {
  const { t } = useTranslation();
  const now = useNow(60_000);
  const { payment, price, visitFee, stars, history } = request;
  const finishedAt = history.find((entry) => entry.status === 'completed')?.at;
  // Celebrate a job just done, not one looked up weeks later.
  const fresh = !!finishedAt && now - Date.parse(finishedAt) < 15 * 60_000;
  return (
    <View className="gap-4">
      {fresh && (
        <View className="items-center">
          <SuccessAnimation />
        </View>
      )}
      <Card>
        <View className="gap-2">
          <BillRow label={t('roadside.service')} value={price} />
          <BillRow label={t('roadside.visitFee')} value={visitFee} />
          <View className="border-t border-border pt-2">
            <BillRow strong label={t('roadside.total')} value={price + visitFee} />
          </View>
          {payment && (
            <View className="flex-row flex-wrap items-center gap-2 pt-1">
              <StatusPill status={payment.status} />
              {payment.method && (
                <Text variant="caption" color="textSecondary">
                  {t('track.paidBy', { method: t(`roadside.${payment.method}`) })}
                </Text>
              )}
            </View>
          )}
        </View>
      </Card>
      {stars !== null && (
        <View className="flex-row items-center gap-2">
          <Text variant="label" color="textSecondary">
            {t('rate.yours')}
          </Text>
          <RatingStars value={stars} />
        </View>
      )}
    </View>
  );
}

function Details({ request }: { request: ServiceRequest }) {
  const { t } = useTranslation();
  const { moment } = useDateText();
  const serviceName = useServiceName();
  const { serviceTypeId, vehicle, landmark, createdAt, status, history } = request;
  return (
    <>
      <Card>
        <View className="gap-4">
          <View className="flex-row items-center gap-3">
            <ServiceIcon serviceTypeId={serviceTypeId} size={40} />
            <View className="flex-1">
              <Text variant="bodyStrong">{serviceName(serviceTypeId)}</Text>
              <Text variant="caption" color="textSecondary" tabular>
                {moment(createdAt)}
              </Text>
            </View>
          </View>
          {vehicle.number !== '' && (
            <InfoRow icon="bike" label={t('request.vehicle')}>
              {vehicle.model ? `${vehicle.number} · ${vehicle.model}` : vehicle.number}
            </InfoRow>
          )}
          {landmark !== '' && (
            <InfoRow icon="pin" label={t('request.landmark')}>
              {landmark}
            </InfoRow>
          )}
        </View>
      </Card>
      <View className="gap-3">
        <Text variant="h3">{t('track.progress')}</Text>
        <StepTimeline status={status} history={history} />
      </View>
    </>
  );
}
