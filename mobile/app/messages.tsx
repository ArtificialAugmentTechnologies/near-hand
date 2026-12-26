import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ChatList } from '@/components/features/account/ChatList';
import { Screen } from '@/components/ui';

export default function Messages() {
  const { t } = useTranslation();
  return (
    <Screen title={t('chat.title')} subtitle={t('chat.subtitle')} onBack={() => router.back()}>
      <ChatList />
    </Screen>
  );
}
