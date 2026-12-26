import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Icon, IconOrb, Screen, showToast, Text, Toggle } from '@/components/ui';
import { useDeleteAccount } from '@/hooks/useAccount';

const ITEMS = ['item1', 'item2', 'item3'] as const;

export default function DeleteAccount() {
  const { t } = useTranslation();
  const [sure, setSure] = useState(false);
  const remove = useDeleteAccount();

  return (
    <Screen
      title={t('deleteAccount.title')}
      subtitle={t('deleteAccount.subtitle')}
      onBack={() => router.back()}
      footer={
        <Button
          variant="danger"
          icon="trash"
          label={t('deleteAccount.button')}
          disabled={!sure}
          loading={remove.isPending}
          onPress={() =>
            remove.mutate(undefined, {
              onSuccess: () => {
                showToast(t('deleteAccount.done'), 'success');
                router.replace('/');
              },
            })
          }
        />
      }
    >
      <View className="items-center">
        <IconOrb icon="trash" tone="rose" size={76} />
      </View>
      <Card>
        <View className="gap-3">
          <Text variant="h3">{t('deleteAccount.whatGoes')}</Text>
          {ITEMS.map((item) => (
            <View key={item} className="flex-row items-start gap-3">
              <Icon name="close" color="errorText" />
              <Text style={{ flex: 1 }}>{t(`deleteAccount.${item}`)}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Text variant="caption" color="textSecondary">
        {t('deleteAccount.keep')}
      </Text>
      <View className="flex-row items-center gap-3">
        <Text variant="bodyStrong" style={{ flex: 1 }}>
          {t('deleteAccount.confirm')}
        </Text>
        <Toggle value={sure} onChange={setSure} accessibilityLabel={t('deleteAccount.confirm')} />
      </View>
    </Screen>
  );
}
