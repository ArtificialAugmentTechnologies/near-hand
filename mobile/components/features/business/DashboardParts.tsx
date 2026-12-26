import { billFor, formatRupees, type BusinessOverview, type JobAd } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NotificationBell } from '@/components/features/account/NotificationBell';
import {
  Avatar,
  Badge,
  Button,
  Card,
  HeroGradient,
  Icon,
  type IconName,
  IconOrb,
  PressableScale,
  Ring,
  Text,
} from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing, type Tone } from '@/theme/tokens';

const onHero = { color: onGradient };

export function DashboardHero({ overview }: { overview?: BusinessOverview }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const profile = useSession((state) => state.user?.profiles.business);
  const { staffConfirmed = 0, staffNeeded = 0 } = overview ?? {};

  return (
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
          <Text style={onHero}>{t('home.hello', { name: profile?.contactName })}</Text>
          <Text variant="h1" numberOfLines={1} style={onHero}>
            {profile?.businessName}
          </Text>
        </View>
        <NotificationBell />
        <Avatar name={profile?.businessName ?? ''} uri={profile?.photoUri} />
      </View>
      <View className="flex-row items-center gap-5">
        <Ring
          size={128}
          stroke={12}
          value={staffNeeded ? staffConfirmed / staffNeeded : 0}
          color={onGradient}
          track="rgba(15, 18, 34, 0.22)"
        >
          <Text variant="h1" tabular accessibilityRole="none" style={onHero}>
            {overview ? `${staffConfirmed}/${staffNeeded}` : '–'}
          </Text>
          <Text variant="caption" align="center" style={[onHero, { maxWidth: 88 }]}>
            {t('dashboard.staffReady')}
          </Text>
        </Ring>
        <View className="flex-1 gap-4">
          <HeroStat
            value={overview && String(overview.applicationsToday)}
            label={t('dashboard.applicationsToday')}
          />
          <HeroStat
            value={overview && formatRupees(overview.spentLast30Days)}
            label={t('dashboard.spent30')}
          />
        </View>
      </View>
    </HeroGradient>
  );
}

const HeroStat = ({ value = '–', label }: { value?: string; label: string }) => (
  <View>
    <Text variant="priceLarge" tabular style={onHero}>
      {value}
    </Text>
    <Text variant="caption" style={onHero}>
      {label}
    </Text>
  </View>
);

export function TodayCard({ ad: { job, candidates } }: { ad: JobAd }) {
  const { t } = useTranslation();
  const { hours } = useDateText();
  const { tones } = useTheme();
  const ink = { color: tones.mint.ink };
  const staff = candidates.filter(({ status }) => status === 'confirmed' || status === 'completed');
  const arrived = staff.filter(({ checkedInAt }) => checkedInAt).length;

  return (
    <Card tone="mint">
      <View className="gap-4">
        <View className="gap-1">
          <Text variant="label" style={ink}>
            {t('dashboard.todaysShift')}
          </Text>
          <Text variant="h3" tabular style={ink}>
            {hours(job)}
          </Text>
        </View>
        <View className="flex-row flex-wrap items-center justify-between gap-3">
          <View className="flex-row">
            {staff.slice(0, 4).map(({ id, worker }, index) => (
              <View
                key={id}
                style={{ marginLeft: index ? -spacing[2] : 0 }}
                className="rounded-full border-2 border-surface"
              >
                <Avatar size="sm" name={worker.name} />
              </View>
            ))}
          </View>
          <Badge
            tone="success"
            icon="checkIn"
            label={t('attendance.arrived', { number: arrived, total: staff.length })}
          />
        </View>
        <Button
          label={t('attendance.open')}
          onPress={() => router.push({ pathname: '/business/shift/[id]', params: { id: job.id } })}
        />
      </View>
    </Card>
  );
}

export const unpaid = ({ candidates }: JobAd) =>
  candidates.flatMap(({ payment }) => (payment?.status === 'pending' ? [payment.amount] : []));

export function PayCard({ ad }: { ad: JobAd }) {
  const { t } = useTranslation();
  const { tones } = useTheme();
  const ink = { color: tones.butter.ink };
  const { day } = useDateText();
  const due = unpaid(ad);
  const label = t('pay.due', { number: due.length, amount: formatRupees(billFor(due).total) });
  return (
    <Card
      tone="butter"
      accessibilityLabel={label}
      onPress={() => router.push({ pathname: '/business/pay/[id]', params: { id: ad.job.id } })}
    >
      <View className="flex-row items-center gap-3">
        <IconOrb icon="wallet" tone="butter" size={52} />
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong" tabular style={ink}>
            {label}
          </Text>
          <Text variant="label" style={ink}>
            {t('pay.shiftOn', { day: day(ad.job.date) })}
          </Text>
        </View>
        <Icon name="chevronRight" tint={tones.butter.ink} />
      </View>
    </Card>
  );
}

interface ShortcutProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone: Tone;
}

/** A pastel tile with a glossy icon, in the style of the service tiles. */
export function Shortcut({ icon, label, onPress, tone }: ShortcutProps) {
  const { tones } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      containerStyle={{ flex: 1 }}
      className="min-h-[120px] justify-between gap-3 overflow-hidden rounded-lg p-4"
      style={{ backgroundColor: tones[tone].bg }}
    >
      <IconOrb icon={icon} tone={tone} size={48} />
      <Text variant="bodyStrong" style={{ color: tones[tone].ink }}>
        {label}
      </Text>
    </PressableScale>
  );
}
