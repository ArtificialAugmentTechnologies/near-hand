import { formatRupees, type PaymentMethod } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { BottomSheet, Button, Text } from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';

interface PaySheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  amount: number;
  saving: boolean;
  onChoose: (method: PaymentMethod) => void;
}

/** Riders choose how to pay; shops record how they were paid. */
export function PaySheet({ open, onClose, title, amount, saving, onChoose }: PaySheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <Text variant="priceLarge" color="accentText" tabular>
        {formatRupees(amount)}
      </Text>
      {USE_MOCK_API && (
        <Text variant="label" color="infoText">
          {t('pay.testOnly')}
        </Text>
      )}
      <Button
        hero
        icon="qr"
        label={t('roadside.upi')}
        loading={saving}
        onPress={() => onChoose('upi')}
      />
      <Button
        variant="secondary"
        icon="pay"
        label={t('roadside.cash')}
        disabled={saving}
        onPress={() => onChoose('cash')}
      />
    </BottomSheet>
  );
}
