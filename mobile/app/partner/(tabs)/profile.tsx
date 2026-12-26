import { formatRupees, localityById } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountMenu, MenuGroup } from '@/components/features/AccountMenu';
import { MenuRow } from '@/components/features/MenuRow';
import { useHoursText, useServiceName } from '@/components/features/roadside/ServiceParts';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Avatar, Badge, Card, InfoRow, Page, Text } from '@/components/ui';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { spacing } from '@/theme/tokens';

export default function PartnerProfile() {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const hoursText = useHoursText();
  const serviceName = useServiceName();
  const profile = useSession((state) => state.user?.profiles.partner);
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
          <Avatar name={profile.shopName} uri={profile.photoUri} size="lg" />
          <Text variant="h1" align="center">
            {profile.shopName}
          </Text>
          <Text color="textSecondary" align="center">
            {`${profile.address}, ${localityById(profile.localityId)?.name[locale] ?? ''}`}
          </Text>
          <View>
            <Badge
              tone={profile.idPhotoUri ? 'warning' : 'neutral'}
              icon="idCard"
              label={t(profile.idPhotoUri ? 'profile.idChecking' : 'profile.idMissing')}
            />
          </View>
        </View>

        <Card>
          <View className="gap-4">
            <InfoRow icon="clock" label={t('shops.hours')}>
              {hoursText(profile)}
            </InfoRow>
            <InfoRow icon="bike" label={t('shops.area')}>
              {profile.serviceRadiusKm > 0
                ? t('shops.radius', { km: profile.serviceRadiusKm })
                : t('roadside.counterOnly')}
            </InfoRow>
            <InfoRow icon="wrench" label={t('shops.services')}>
              {profile.services
                .map(
                  ({ serviceTypeId, price }) =>
                    `${serviceName(serviceTypeId)} ${formatRupees(price)}`,
                )
                .join(' · ')}
            </InfoRow>
          </View>
        </Card>

        <MenuGroup>
          <MenuRow
            icon="shop"
            label={t('home.editProfile')}
            onPress={() =>
              router.push({ pathname: '/profile/[role]', params: { role: 'partner' } })
            }
          />
          <MenuRow
            icon="wallet"
            label={t('tabs.earnings')}
            onPress={() => router.navigate('/partner/earnings')}
          />
        </MenuGroup>
        <AccountMenu />
      </ScrollView>
    </Page>
  );
}
