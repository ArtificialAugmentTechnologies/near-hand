import { jobRoleById, shiftPay, type Application } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Icon, IconOrb, PriceTag, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';
import { useLocale } from '@/i18n';
import { formatDuration } from '@/services/format';
import { useTheme } from '@/theme/ThemeProvider';
import { RoleTile } from '../jobs/JobCard';

const openInvite = (id: string) => router.push({ pathname: '/worker/invite/[id]', params: { id } });
const openShift = (id: string) => router.push({ pathname: '/worker/shift/[id]', params: { id } });

/** "A business wants you": gold, because it is a chance to earn. */
export function InviteCard({ application }: { application: Application }) {
  const { t } = useTranslation();
  const { tones } = useTheme();
  const now = useNow(30_000);
  const { job, respondBy } = application;
  const left = respondBy ? Date.parse(respondBy) - now : 0;
  const ink = { color: tones.butter.ink };

  return (
    <Card
      tone="butter"
      onPress={() => openInvite(application.id)}
      accessibilityLabel={t('invite.banner', { business: job.business.name })}
    >
      <View className="flex-row items-center gap-3">
        <IconOrb icon="invite" tone="butter" size={52} />
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong" style={ink}>
            {t('invite.banner', { business: job.business.name })}
          </Text>
          <Text variant="label" style={ink} tabular>
            {left > 0
              ? t('invite.timeLeft', { time: formatDuration(left, t) })
              : t('invite.expired')}
          </Text>
        </View>
        <Icon name="chevronRight" tint={tones.butter.ink} />
      </View>
    </Card>
  );
}

/** The shift that matters today, with its one next step. */
export function TodayShiftCard({ application }: { application: Application }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { tones } = useTheme();
  const { hours } = useDateText();
  const { job, checkedInAt } = application;
  const ink = { color: tones.mint.ink };

  return (
    <Card tone="mint">
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <RoleTile job={job} size={52} />
          <View className="flex-1">
            <Text variant="label" style={ink}>
              {t(checkedInAt ? 'shift.working' : 'shift.today')}
            </Text>
            <Text variant="h3" style={ink}>
              {jobRoleById(job.roleId)?.name[locale]}
            </Text>
            <Text variant="label" style={ink} tabular>
              {hours(job)}
            </Text>
          </View>
          <PriceTag amount={shiftPay(job)} />
        </View>
        <Button
          icon={checkedInAt ? 'timer' : 'checkIn'}
          label={t(checkedInAt ? 'shift.view' : 'shift.open')}
          onPress={() => openShift(application.id)}
        />
      </View>
    </Card>
  );
}
