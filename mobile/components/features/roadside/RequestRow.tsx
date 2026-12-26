import { formatRupees, type ServiceRequest } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, StatusPill, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { ServiceIcon, useServiceName } from './ServiceParts';

export function RequestRow({ request }: { request: ServiceRequest }) {
  const { t } = useTranslation();
  const { moment } = useDateText();
  const serviceName = useServiceName();
  const { id, serviceTypeId, shop, status, payment, createdAt } = request;
  const name = serviceName(serviceTypeId);

  return (
    <Card
      accessibilityLabel={`${name}, ${shop?.name ?? ''}, ${t(`status.${status}`)}`}
      onPress={() => router.push({ pathname: '/customer/track/[id]', params: { id } })}
    >
      <View className="flex-row items-center gap-3">
        <ServiceIcon serviceTypeId={serviceTypeId} />
        <View className="flex-1 gap-1">
          <Text variant="bodyStrong">{name}</Text>
          <Text variant="caption" color="textSecondary" tabular numberOfLines={1}>
            {shop ? `${shop.name} · ${moment(createdAt)}` : moment(createdAt)}
          </Text>
          <View className="flex-row flex-wrap gap-1.5">
            <StatusPill status={status} />
            {payment && <StatusPill status={payment.status} />}
          </View>
        </View>
        {payment && (
          <Text variant="price" tabular>
            {formatRupees(payment.amount)}
          </Text>
        )}
      </View>
    </Card>
  );
}
