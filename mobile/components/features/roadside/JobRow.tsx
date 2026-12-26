import { formatRupees, localityById, type PartnerJob } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, StatusPill, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';
import { ServiceIcon, useServiceName } from './ServiceParts';

/** A call-out in a shop's list: what, who, where, and what it earned. */
export function JobRow({ job }: { job: PartnerJob }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { moment } = useDateText();
  const serviceName = useServiceName();
  const name = serviceName(job.serviceTypeId);
  const area = localityById(job.localityId)?.name[locale] ?? '';
  const open = () =>
    job.status === 'requested'
      ? router.push({ pathname: '/partner/incoming/[id]', params: { id: job.id } })
      : router.push({ pathname: '/partner/job/[id]', params: { id: job.id } });

  return (
    <Card
      accessibilityLabel={`${name}, ${job.customerName}, ${t(`status.${job.status}`)}`}
      onPress={open}
    >
      <View className="flex-row items-center gap-3">
        <ServiceIcon serviceTypeId={job.serviceTypeId} />
        <View className="flex-1 gap-1">
          <Text variant="bodyStrong">{name}</Text>
          <Text variant="caption" color="textSecondary" numberOfLines={1} tabular>
            {`${job.customerName} · ${area} · ${moment(job.createdAt)}`}
          </Text>
          <View className="flex-row flex-wrap gap-1.5">
            <StatusPill status={job.status} />
            {job.payment && <StatusPill status={job.payment.status} />}
          </View>
        </View>
        <Text
          variant="price"
          tabular
          color={job.payment?.status === 'paid' ? 'accentText' : 'textPrimary'}
        >
          {formatRupees(job.payment ? job.payment.kept : job.price + job.visitFee)}
        </Text>
      </View>
    </Card>
  );
}
