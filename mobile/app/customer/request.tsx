import { zodResolver } from '@hookform/resolvers/zod';
import {
  formatRupees,
  pickShop,
  priceFor,
  SERVICE_TYPES,
  serviceRequestSchema,
  travelMinutes,
  VISIT_FEE,
  type ServiceRequestDraft,
  type ServiceRequestInput,
} from '@app/shared';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { useForm, useWatch, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BillRow } from '@/components/features/business/BillRow';
import { LocalityField } from '@/components/features/profile/fields';
import { lowestPrice, ServiceTile } from '@/components/features/roadside/ServiceParts';
import { VehicleSheet } from '@/components/features/roadside/VehicleSheet';
import { TextField } from '@/components/form';
import { useField } from '@/components/form/useField';
import { Button, Card, Chip, Icon, Screen, showToast, Skeleton, Text } from '@/components/ui';
import { useActiveRequest, useRequestService, useShops, useVehicles } from '@/hooks/useCustomer';
import { errorCode } from '@/services/errors';
import { useSession } from '@/store/session';

const close = () => (router.canGoBack() ? router.back() : router.replace('/customer/home'));

export default function RequestService() {
  const { t } = useTranslation();
  const { service } = useLocalSearchParams<{ service?: string }>();
  const profile = useSession((state) => state.user?.profiles.customer);
  const active = useActiveRequest();
  const vehicles = useVehicles();
  const send = useRequestService();
  /** The service and area the server last said no one could reach. */
  const [refused, setRefused] = useState<string | null>(null);

  const { control, handleSubmit, setValue, getValues } = useForm<
    ServiceRequestInput,
    unknown,
    ServiceRequestDraft
  >({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
      serviceTypeId: SERVICE_TYPES.some(({ id }) => id === service) ? service : '',
      vehicleId: '',
      localityId: profile?.localityId ?? '',
      landmark: '',
    },
  });
  const [serviceTypeId, localityId] = useWatch({ control, name: ['serviceTypeId', 'localityId'] });
  const shops = useShops(localityId);
  const chosen = serviceTypeId ? pickShop(shops.data ?? [], serviceTypeId) : undefined;

  // Picks the rider's first vehicle once the list arrives.
  const firstVehicle = vehicles.data?.[0]?.id;
  useEffect(() => {
    if (firstVehicle && !getValues('vehicleId')) setValue('vehicleId', firstVehicle);
  }, [firstVehicle, getValues, setValue]);

  // Changing either choice clears the refusal: it was only about that service in that area.
  const choice = `${serviceTypeId}|${localityId}`;

  // One call-out at a time: if one is already going, show that instead. Not while this screen's
  // own request is on its way to the tracking screen.
  if (active && !send.isPending && !send.isSuccess) {
    return <Redirect href={{ pathname: '/customer/track/[id]', params: { id: active.id } }} />;
  }

  const submit = handleSubmit((draft) =>
    send.mutate(draft, {
      onSuccess: (request) =>
        router.replace({ pathname: '/customer/track/[id]', params: { id: request.id } }),
      onError: (error) =>
        errorCode(error) === 'no_mechanic'
          ? setRefused(choice)
          : showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
    }),
  );

  const unavailable =
    refused === choice || (!!serviceTypeId && !!localityId && !shops.isPending && !chosen);
  const price = chosen && serviceTypeId ? (priceFor(chosen, serviceTypeId) ?? 0) : 0;

  return (
    <Screen
      title={t('request.title')}
      subtitle={t('request.subtitle')}
      onBack={close}
      footer={
        <Button
          hero
          icon="search"
          label={t('request.send')}
          loading={send.isPending}
          disabled={unavailable}
          onPress={() => void submit()}
        />
      }
    >
      <Section title={t('request.service')}>
        <ServiceField control={control} prices={shops.data} />
      </Section>

      <Section title={t('request.where')}>
        <LocalityField control={control} name="localityId" />
        <TextField
          control={control}
          name="landmark"
          label={t('request.landmark')}
          hint={t('request.landmarkHint')}
          placeholder={t('request.landmarkPlaceholder')}
        />
      </Section>

      <Section title={t('request.vehicle')}>
        {vehicles.isPending ? <Skeleton height={44} /> : <VehicleField control={control} />}
      </Section>

      {serviceTypeId !== '' && (
        <Section title={t('request.price')}>
          {shops.isPending ? (
            <Skeleton height={140} />
          ) : unavailable || !chosen ? (
            <Card>
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <Icon name="alert" color="warningText" />
                  <Text variant="bodyStrong" style={{ flex: 1 }}>
                    {t('request.noMechanic')}
                  </Text>
                </View>
                <Text color="textSecondary">{t('request.noMechanicBody')}</Text>
                <Button
                  variant="secondary"
                  icon="map"
                  label={t('request.seeShops')}
                  onPress={() => router.navigate('/customer/shops')}
                />
              </View>
            </Card>
          ) : (
            <Card>
              <View className="gap-2">
                <BillRow label={t('roadside.service')} value={price} />
                <BillRow label={t('roadside.visitFee')} value={VISIT_FEE} />
                <View className="border-t border-border pt-2">
                  <BillRow strong label={t('roadside.total')} value={price + VISIT_FEE} />
                </View>
                <Text variant="caption" color="textSecondary">
                  {t('request.closest', {
                    shop: chosen.name,
                    minutes: travelMinutes(chosen.distanceM),
                  })}
                </Text>
                <Text variant="caption" color="textSecondary">
                  {t('roadside.payAfter', { amount: formatRupees(price + VISIT_FEE) })}
                </Text>
              </View>
            </Card>
          )}
        </Section>
      )}
    </Screen>
  );
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View className="gap-3">
    <Text variant="h3">{title}</Text>
    {children}
  </View>
);

function ServiceField({
  control,
  prices,
}: {
  control: Control<ServiceRequestInput>;
  prices: Parameters<typeof lowestPrice>[0];
}) {
  const { t } = useTranslation();
  const { field, error } = useField({ control, name: 'serviceTypeId' });
  return (
    <View className="gap-1.5">
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('request.service')}
        className="flex-row flex-wrap gap-3"
      >
        {SERVICE_TYPES.map((service) => (
          <ServiceTile
            key={service.id}
            service={service}
            price={lowestPrice(prices, service)}
            selected={field.value === service.id}
            onPress={() => field.onChange(service.id)}
          />
        ))}
      </View>
      {error && (
        <Text variant="caption" color="errorText" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

function VehicleField({ control }: { control: Control<ServiceRequestInput> }) {
  const { t } = useTranslation();
  const { data: vehicles = [] } = useVehicles();
  const { field, error } = useField({ control, name: 'vehicleId' });
  const [adding, setAdding] = useState(false);

  return (
    <View className="gap-1.5">
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
        {vehicles.map((vehicle) => (
          <Chip
            key={vehicle.id}
            icon="bike"
            label={vehicle.model ? `${vehicle.number} · ${vehicle.model}` : vehicle.number}
            selected={field.value === vehicle.id}
            onPress={() => field.onChange(vehicle.id)}
          />
        ))}
        <Chip icon="plus" label={t('vehicles.add')} onPress={() => setAdding(true)} />
      </View>
      {error && (
        <Text variant="caption" color="errorText" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      <VehicleSheet
        open={adding}
        onClose={() => setAdding(false)}
        onAdded={(vehicle) => field.onChange(vehicle.id)}
      />
    </View>
  );
}
