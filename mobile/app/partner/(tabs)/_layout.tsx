import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { FloatingTabBar } from '@/components/features/TabBar';
import type { IconName } from '@/components/ui';
import { usePartnerJobs } from '@/hooks/usePartner';
import { useTheme } from '@/theme/ThemeProvider';

const icons: Record<string, IconName> = {
  requests: 'home',
  earnings: 'wallet',
  profile: 'shop',
};

export default function PartnerTabs() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: jobs = [] } = usePartnerJobs();
  const waiting = jobs.filter(({ status }) => status === 'requested').length;

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} icons={icons} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen
        name="requests"
        options={{ title: t('tabs.requests'), tabBarBadge: waiting || undefined }}
      />
      <Tabs.Screen name="earnings" options={{ title: t('tabs.earnings') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile') }} />
    </Tabs>
  );
}
