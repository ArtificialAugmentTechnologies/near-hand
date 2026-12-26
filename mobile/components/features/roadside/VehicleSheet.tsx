import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleSchema, type Vehicle, type VehicleInput } from '@app/shared';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { TextField } from '@/components/form';
import { BottomSheet, Button } from '@/components/ui';
import { useAddVehicle } from '@/hooks/useCustomer';

interface VehicleSheetProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (vehicle: Vehicle) => void;
}

export function VehicleSheet({ open, onClose, onAdded }: VehicleSheetProps) {
  const { t } = useTranslation();
  const add = useAddVehicle();
  const { control, handleSubmit, reset } = useForm<VehicleInput, unknown, VehicleInput>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: { number: '', model: '' },
  });

  // Each time it opens, it starts empty.
  useEffect(() => {
    if (open) reset({ number: '', model: '' });
  }, [open, reset]);

  const save = handleSubmit((vehicle) =>
    add.mutate(vehicle, {
      onSuccess: (saved) => {
        onAdded?.(saved);
        onClose();
      },
    }),
  );

  return (
    <BottomSheet open={open} onClose={onClose} title={t('vehicles.add')}>
      <TextField
        control={control}
        name="number"
        label={t('fields.vehicleNumber')}
        hint={t('fields.vehicleHint')}
        placeholder="TN 30 AB 1234"
        autoCapitalize="characters"
        maxLength={14}
      />
      <TextField
        control={control}
        name="model"
        label={t('fields.vehicleModel')}
        placeholder="Honda Activa 6G"
      />
      <Button hero label={t('vehicles.save')} loading={add.isPending} onPress={() => void save()} />
    </BottomSheet>
  );
}
