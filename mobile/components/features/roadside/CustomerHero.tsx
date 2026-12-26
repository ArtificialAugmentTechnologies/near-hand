import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NotificationBell } from '@/components/features/account/NotificationBell';
import { Avatar, Content, DemoBadge, HeroGradient, PressableScale, Text } from '@/components/ui';
import { useSession } from '@/store/session';
import { onGradient, radii, spacing } from '@/theme/tokens';
import { AreaPicker } from './AreaPicker';

const onHero = { color: onGradient };

interface CustomerHeroProps {
  /** The area shops are listed from. */
  area: string;
  onAreaChange: (localityId: string) => void;
  /** Room left at the bottom for the search bar that overlaps it. */
  overlap: number;
}

/** Where you are, a short promise, and the bell and avatar. The search bar overlaps its foot. */
export function CustomerHero({ area, onAreaChange, overlap }: CustomerHeroProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const profile = useSession((state) => state.user?.profiles.customer);

  return (
    <HeroGradient
      style={{
        paddingTop: insets.top + spacing[3],
        paddingBottom: spacing[5] + overlap,
        borderBottomLeftRadius: radii.xl,
        borderBottomRightRadius: radii.xl,
      }}
    >
      <Content style={{ gap: spacing[5] }}>
        <View className="flex-row items-center gap-2">
          <View className="flex-1 items-start">
            <AreaPicker onHero value={area} onChange={onAreaChange} />
          </View>
          <DemoBadge onHero />
          <NotificationBell />
          <PressableScale
            onPress={() => router.navigate('/customer/profile')}
            accessibilityLabel={t('tabs.profile')}
          >
            <Avatar name={profile?.name ?? ''} uri={profile?.photoUri} />
          </PressableScale>
        </View>
        <View className="gap-1">
          <Text style={[onHero, { opacity: 0.9 }]}>{t('home.hello', { name: profile?.name })}</Text>
          <Text variant="h1" style={onHero}>
            {t('customer.heroTitle')}
          </Text>
        </View>
      </Content>
    </HeroGradient>
  );
}
