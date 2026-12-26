import { localityById } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountMenu, MenuGroup } from '@/components/features/AccountMenu';
import { MenuRow } from '@/components/features/MenuRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Avatar, Page, Text } from '@/components/ui';
import { useVehicles } from '@/hooks/useCustomer';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { spacing } from '@/theme/tokens';

export default function CustomerProfile() {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const profile = useSession((state) => state.user?.profiles.customer);
  const { data: vehicles } = useVehicles();
  if (!profile) return null;

  return (
    <Page>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + spacing[6],
          paddingHorizontal: spacing[4],
          paddingBottom: bottom,
          gap: spacing[6],
        }}
      >
        <View className="items-center gap-2">
          <Avatar name={profile.name} uri={profile.photoUri} size="lg" />
          <Text variant="h1" align="center">
            {profile.name}
          </Text>
          <Text color="textSecondary" align="center">
            {localityById(profile.localityId)?.name[locale]}
          </Text>
        </View>
        <MenuGroup>
          <MenuRow
            icon="person"
            label={t('home.editProfile')}
            onPress={() =>
              router.push({ pathname: '/profile/[role]', params: { role: 'customer' } })
            }
          />
          <MenuRow
            icon="bike"
            label={t('vehicles.title')}
            value={vehicles && String(vehicles.length)}
            onPress={() => router.push('/customer/vehicles')}
          />
          <MenuRow
            icon="history"
            label={t('activity.title')}
            onPress={() => router.navigate('/customer/activity')}
          />
        </MenuGroup>
        <AccountMenu />
      </ScrollView>
    </Page>
  );
}
