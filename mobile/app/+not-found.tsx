import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Backdrop, EmptyState } from '@/components/ui';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <View className="flex-1 justify-center">
      <Backdrop />
      <EmptyState
        title={t('common.notFound')}
        actionLabel={t('common.goHome')}
        onAction={() => router.replace('/')}
      />
    </View>
  );
}
