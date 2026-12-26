import { localityById } from '@app/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Icon, PressableScale, Text } from '@/components/ui';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing } from '@/theme/tokens';

const onHero = { color: onGradient };

/** Greets the rider and offers the one thing they usually came for. */
export function CustomerHero({ busy }: { busy: boolean }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const { textGradient, shadows } = useTheme();
  const profile = useSession((state) => state.user?.profiles.customer);
  const area = profile && localityById(profile.localityId)?.name[locale];

  return (
    <LinearGradient
      colors={textGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        paddingTop: insets.top + spacing[5],
        paddingHorizontal: spacing[5],
        paddingBottom: spacing[6],
        borderBottomLeftRadius: radii.xl,
        borderBottomRightRadius: radii.xl,
        gap: spacing[5],
      }}
    >
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Text style={onHero}>{t('home.hello', { name: profile?.name })}</Text>
          <View className="flex-row items-center gap-1">
            <Icon name="pin" size={14} tint={onGradient} />
            <Text variant="label" style={onHero}>
              {area}
            </Text>
          </View>
        </View>
        <PressableScale
          onPress={() => router.navigate('/customer/profile')}
          accessibilityLabel={t('tabs.profile')}
        >
          <Avatar name={profile?.name ?? ''} uri={profile?.photoUri} />
        </PressableScale>
      </View>
      <View className="gap-1">
        <Text variant="display" style={onHero}>
          {t('customer.heroTitle')}
        </Text>
        <Text style={onHero}>{t('customer.heroBody')}</Text>
      </View>
      {!busy && (
        <PressableScale
          onPress={() => router.push('/customer/request')}
          accessibilityLabel={t('customer.getHelp')}
          containerStyle={{ boxShadow: shadows.raised, borderRadius: radii.md }}
          className="min-h-[56px] flex-row items-center justify-center gap-2 rounded-md bg-surface px-5"
        >
          <Icon name="wrench" color="primaryText" />
          <Text variant="button" color="primaryText">
            {t('customer.getHelp')}
          </Text>
        </PressableScale>
      )}
    </LinearGradient>
  );
}
