import type { Vehicle } from '@app/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { VehicleSheet } from '@/components/features/roadside/VehicleSheet';
import {
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Icon,
  IconButton,
  Screen,
  showToast,
  Skeleton,
  Text,
} from '@/components/ui';
import { useRemoveVehicle, useVehicles } from '@/hooks/useCustomer';

const back = () => (router.canGoBack() ? router.back() : router.replace('/customer/profile'));

export default function Vehicles() {
  const { t } = useTranslation();
  const { data = [], isPending, error, refetch } = useVehicles();
  const remove = useRemoveVehicle();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Vehicle | null>(null);

  return (
    <Screen
      title={t('vehicles.title')}
      subtitle={t('vehicles.subtitle')}
      onBack={back}
      footer={<Button hero icon="plus" label={t('vehicles.add')} onPress={() => setAdding(true)} />}
    >
      {isPending ? (
        <Skeleton height={80} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState icon="bike" title={t('vehicles.emptyTitle')} body={t('vehicles.emptyBody')} />
      ) : (
        <View className="gap-3">
          {data.map((vehicle) => (
            <Card key={vehicle.id}>
              <View className="flex-row items-center gap-3">
                <View className="h-12 w-12 items-center justify-center rounded-md bg-secondarySoft">
                  <Icon name="bike" size={24} color="secondaryText" />
                </View>
                <View className="flex-1 gap-0.5">
                  <Text variant="h3" tabular>
                    {vehicle.number}
                  </Text>
                  {vehicle.model !== '' && (
                    <Text variant="label" color="textSecondary">
                      {vehicle.model}
                    </Text>
                  )}
                </View>
                <IconButton
                  icon="close"
                  label={t('vehicles.remove', { number: vehicle.number })}
                  onPress={() => setRemoving(vehicle)}
                />
              </View>
            </Card>
          ))}
        </View>
      )}

      <VehicleSheet
        open={adding}
        onClose={() => setAdding(false)}
        onAdded={() => showToast(t('vehicles.added'), 'success')}
      />
      <BottomSheet
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={t('vehicles.removeTitle', { number: removing?.number ?? '' })}
      >
        <Button
          variant="danger"
          label={t('vehicles.removeConfirm')}
          loading={remove.isPending}
          onPress={() =>
            removing && remove.mutate(removing.id, { onSuccess: () => setRemoving(null) })
          }
        />
        <Button variant="ghost" label={t('vehicles.keep')} onPress={() => setRemoving(null)} />
      </BottomSheet>
    </Screen>
  );
}
