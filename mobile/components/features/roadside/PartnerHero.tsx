import { formatRupees, type PartnerSummary } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NotificationBell } from '@/components/features/account/NotificationBell';
import {
  Avatar,
  Button,
  HeroGradient,
  Icon,
  type IconName,
  PressableScale,
  Text,
  Toggle,
} from '@/components/ui';
import { useSetOnline } from '@/hooks/usePartner';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing } from '@/theme/tokens';

const onHero = { color: onGradient };
/** Darkens rather than lightens, so white text on top stays readable. */
const SHADE = 'rgba(15, 18, 34, 0.14)';

export function PartnerHero({ summary }: { summary?: PartnerSummary }) {
  const { t } = useTranslation();

  const insets = useSafeAreaInsets();
  const profile = useSession((state) => state.user?.profiles.partner);

  return (
    <View>
      <HeroGradient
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
            <Text style={onHero}>{t('home.hello', { name: profile?.ownerName })}</Text>
            <Text variant="h1" numberOfLines={1} style={onHero}>
              {profile?.shopName}
            </Text>
          </View>
          <NotificationBell />
          <PressableScale
            onPress={() => router.navigate('/partner/profile')}
            accessibilityLabel={t('tabs.profile')}
          >
            <Avatar name={profile?.shopName ?? ''} uri={profile?.photoUri} />
          </PressableScale>
        </View>
        <PressableScale
          onPress={() => router.navigate('/partner/earnings')}
          accessibilityLabel={t('tabs.earnings')}
          className="flex-row rounded-lg px-2 py-3"
          style={{ backgroundColor: SHADE }}
        >
          <Stat
            icon="wallet"
            value={summary && formatRupees(summary.earnedToday)}
            label={t('partner.earnedToday')}
          />
          <Stat
            icon="wrench"
            value={summary && String(summary.jobsToday)}
            label={t('partner.jobsToday')}
          />
          <Stat
            icon="star"
            value={summary && (summary.ratingCount ? summary.rating.toFixed(1) : '–')}
            label={t('home.rating')}
          />
        </PressableScale>
      </HeroGradient>
      <View className="px-4 pt-5">
        <OnlineCard summary={summary} />
      </View>
    </View>
  );
}

function Stat({ icon, value, label }: { icon: IconName; value?: string; label: string }) {
  return (
    <View className="flex-1 items-center gap-0.5 px-1">
      <View className="flex-row items-center gap-1.5">
        <Icon name={icon} size={16} tint={onGradient} />
        <Text variant="price" tabular style={onHero}>
          {value ?? '–'}
        </Text>
      </View>
      <Text variant="caption" align="center" style={onHero}>
        {label}
      </Text>
    </View>
  );
}

/** The switch a shop uses to start and stop taking call-outs. */
function OnlineCard({ summary }: { summary?: PartnerSummary }) {
  const { t } = useTranslation();
  const { shadows, tones } = useTheme();
  const save = useSetOnline();
  const online = save.isPending ? save.variables : (summary?.online ?? false);
  const style = { boxShadow: shadows.card };
  // Online, the card turns into a mint tile, so the shop's state reads at a glance.
  const live = online ? { backgroundColor: tones.mint.bg, borderColor: tones.mint.bg } : undefined;
  const ink = online ? { color: tones.mint.ink } : undefined;

  if (summary && !summary.takesCallOuts) {
    return (
      <View className="gap-3 rounded-lg border border-glassEdge bg-glass p-4" style={style}>
        <View className="flex-row items-center gap-3">
          <Icon name="shop" color="secondaryText" />
          <Text variant="bodyStrong" style={{ flex: 1 }}>
            {t('partner.counterTitle')}
          </Text>
        </View>
        <Text variant="label" color="textSecondary">
          {t('partner.counterBody')}
        </Text>
        <Button
          variant="secondary"
          label={t('partner.setArea')}
          onPress={() => router.push({ pathname: '/profile/[role]', params: { role: 'partner' } })}
        />
      </View>
    );
  }

  return (
    <View
      className="flex-row items-center gap-3 rounded-lg border border-glassEdge bg-glass p-4"
      style={[style, live]}
    >
      <View
        className={`h-11 w-11 items-center justify-center rounded-full ${
          online ? 'bg-successSoft' : 'bg-surfaceAlt'
        }`}
      >
        <Icon name="power" color={online ? 'successText' : 'textSecondary'} />
      </View>
      <View className="flex-1">
        <Text variant="bodyStrong" style={ink}>
          {t(online ? 'partner.online' : 'partner.offline')}
        </Text>
        <Text variant="caption" color="textSecondary" style={ink}>
          {t(online ? 'partner.onlineBody' : 'partner.offlineBody')}
        </Text>
      </View>
      <Toggle value={online} onChange={save.mutate} accessibilityLabel={t('partner.online')} />
    </View>
  );
}
