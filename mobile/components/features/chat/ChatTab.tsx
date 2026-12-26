import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ChatList } from '@/components/features/account/ChatList';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Screen } from '@/components/ui';

/** The chat tab for workers and businesses; riders and shops reach the same list from Profile. */
export function ChatTab() {
  const { t } = useTranslation();
  const bottom = useTabBarSpace();
  return (
    <Screen title={t('chat.title')} subtitle={t('chat.subtitle')}>
      <View style={{ paddingBottom: bottom }}>
        <ChatList />
      </View>
    </Screen>
  );
}
