import { formatRupees, REFERRAL_REWARD } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Share, View } from 'react-native';
import {
  Button,
  Card,
  ErrorState,
  HeroGradient,
  IconOrb,
  PressableScale,
  Screen,
  Skeleton,
  Text,
} from '@/components/ui';
import { useReferral } from '@/hooks/useAccount';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, onGradientGlass, radii, spacing } from '@/theme/tokens';

const onHero = { color: onGradient };

export default function Referral() {
  const { t } = useTranslation();
  const { shadows } = useTheme();
  const { data, isPending, error, refetch } = useReferral();
  const reward = formatRupees(data?.rewardPerFriend ?? REFERRAL_REWARD);

  const share = () => {
    if (!data) return;
    // Closing the share panel is not a failure worth a message.
    Share.share({ message: t('referral.shareText', { code: data.code }) }).catch(() => undefined);
  };

  return (
    <Screen
      title={t('referral.title')}
      onBack={() => router.back()}
      footer={data && <Button hero icon="share" label={t('referral.share')} onPress={share} />}
    >
      <View style={{ borderRadius: radii.xl, boxShadow: shadows.glow }}>
        <HeroGradient
          style={{
            borderRadius: radii.xl,
            padding: spacing[5],
            gap: spacing[4],
            alignItems: 'center',
          }}
        >
          <IconOrb icon="gift" tone="butter" size={76} />
          <Text variant="h1" align="center" style={onHero}>
            {t('referral.headline', { amount: reward })}
          </Text>
          <Text align="center" style={onHero}>
            {t('referral.body', { amount: reward })}
          </Text>
          {isPending ? (
            <Skeleton width={180} height={52} radius={radii.md} />
          ) : (
            data && (
              <PressableScale
                onPress={share}
                accessibilityLabel={`${t('referral.codeLabel')}: ${data.code}`}
                className="items-center gap-0.5 rounded-md px-6 py-3"
                style={{
                  backgroundColor: onGradientGlass.fill,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: onGradientGlass.edge,
                }}
              >
                <Text variant="caption" style={onHero}>
                  {t('referral.codeLabel')}
                </Text>
                <Text variant="h2" tabular style={[onHero, { letterSpacing: 3 }]}>
                  {data.code}
                </Text>
              </PressableScale>
            )
          )}
        </HeroGradient>
      </View>

      {error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        data && (
          <Card>
            <View className="flex-row">
              <Stat value={String(data.invited)} label={t('referral.invited')} />
              <Stat value={String(data.joined)} label={t('referral.joined')} />
              <Stat value={formatRupees(data.earned)} label={t('referral.earned')} />
            </View>
          </Card>
        )
      )}

      <View className="gap-3">
        <Text variant="h3">{t('referral.how')}</Text>
        {(
          [
            ['share', 'lilac', t('referral.step1')],
            ['person', 'sky', t('referral.step2')],
            ['gift', 'mint', t('referral.step3', { amount: reward })],
          ] as const
        ).map(([icon, tone, text], index) => (
          <View key={icon} className="flex-row items-center gap-3">
            <IconOrb icon={icon} tone={tone} size={44} />
            <Text variant="bodyStrong" style={{ flex: 1 }}>
              {`${index + 1}. ${text}`}
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View
      className="flex-1 items-center gap-0.5"
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text variant="price" tabular>
        {value}
      </Text>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
    </View>
  );
}
