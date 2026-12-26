import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { FloatingTabBar } from '@/components/features/TabBar';
import type { IconName } from '@/components/ui';
import { useActiveRequest } from '@/hooks/useCustomer';
import { useTheme } from '@/theme/ThemeProvider';

const icons: Record<string, IconName> = {
  home: 'home',
  shops: 'map',
  help: 'wrench',
  activity: 'history',
  profile: 'person',
};

export default function CustomerTabs() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const active = useActiveRequest();

  return (
    <Tabs
      tabBar={(props) => (
        <FloatingTabBar
          {...props}
          icons={icons}
          action={{
            route: 'help',
            // One call-out at a time: while one is going, the button follows it instead.
            onPress: () =>
              active
                ? router.push({ pathname: '/customer/track/[id]', params: { id: active.id } })
                : router.push('/customer/request'),
          }}
        />
      )}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="home" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="shops" options={{ title: t('tabs.shops') }} />
      <Tabs.Screen name="help" options={{ title: t(active ? 'tabs.track' : 'tabs.help') }} />
      <Tabs.Screen name="activity" options={{ title: t('tabs.activity') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile') }} />
    </Tabs>
  );
}
