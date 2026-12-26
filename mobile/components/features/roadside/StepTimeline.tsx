import { SERVICE_PROGRESS, type ServiceRequestStatus } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { formatTime } from '@/services/format';

interface StepTimelineProps {
  status: ServiceRequestStatus;
  history: { status: ServiceRequestStatus; at: string }[];
}

const clock = (iso: string) => {
  const at = new Date(iso);
  return formatTime(at.getHours() * 60 + at.getMinutes());
};

/** What has happened, then what is still to come. Nothing follows a cancellation. */
export function StepTimeline({ status, history }: StepTimelineProps) {
  const { t } = useTranslation();
  const done = history.map((entry) => ({ ...entry, at: entry.at as string | null }));
  const reached = SERVICE_PROGRESS.indexOf(status as (typeof SERVICE_PROGRESS)[number]);
  const steps =
    status === 'cancelled'
      ? done
      : [
          ...done,
          ...SERVICE_PROGRESS.slice(reached + 1).map((step) => ({ status: step, at: null })),
        ];

  return (
    <View>
      {steps.map(({ status: step, at }, index) => {
        const failed = step === 'cancelled';
        const last = index === steps.length - 1;
        return (
          <View key={step} className="flex-row gap-4">
            <View className="items-center">
              <View
                className={`h-7 w-7 items-center justify-center rounded-full ${
                  failed ? 'bg-errorSoft' : at ? 'bg-primary' : 'border-2 border-border bg-surface'
                }`}
              >
                {at && (
                  <Icon
                    name={failed ? 'close' : 'check'}
                    size={16}
                    color={failed ? 'errorText' : 'onPrimary'}
                  />
                )}
              </View>
              {!last && (
                <View
                  className={`w-0.5 flex-1 ${steps[index + 1]?.at ? 'bg-primary' : 'bg-border'}`}
                />
              )}
            </View>
            <View className={`flex-1 flex-row justify-between gap-3 ${last ? '' : 'pb-5'}`}>
              <Text variant="bodyStrong" color={at ? 'textPrimary' : 'textSecondary'}>
                {t(`status.${step}`)}
              </Text>
              {at && (
                <Text variant="caption" color="textSecondary" tabular>
                  {clock(at)}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
