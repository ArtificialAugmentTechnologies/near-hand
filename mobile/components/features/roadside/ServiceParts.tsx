import {
  formatRupees,
  isAllDay,
  priceFor,
  serviceTypeById,
  type ServiceShop,
  type ServiceType,
  type ShopCard,
} from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, PressableScale, Text, toIconName } from '@/components/ui';
import { useLocale } from '@/i18n';
import { formatTime } from '@/services/format';

/** The round teal tile used for a service everywhere. */
export function ServiceIcon({
  serviceTypeId,
  size = 48,
}: {
  serviceTypeId: string;
  size?: number;
}) {
  return (
    <View
      className="items-center justify-center rounded-full bg-secondarySoft"
      style={{ width: size, height: size }}
    >
      <Icon
        name={toIconName(serviceTypeById(serviceTypeId)?.icon ?? 'wrench')}
        size={size / 2}
        color="secondaryText"
      />
    </View>
  );
}

export function useServiceName() {
  const locale = useLocale();
  return (serviceTypeId: string) => serviceTypeById(serviceTypeId)?.name[locale] ?? '';
}

/** The cheapest open shop's price, or the usual price when none nearby is open. */
export function lowestPrice(shops: readonly ShopCard[] | undefined, service: ServiceType) {
  const prices = (shops ?? []).flatMap((shop) => {
    const price = shop.open ? priceFor(shop, service.id) : null;
    return price === null ? [] : [price];
  });
  return prices.length > 0 ? Math.min(...prices) : service.indicativePrice;
}

/** "8:00 AM – 9:00 PM", or "Open 24 hours". */
export function useHoursText() {
  const { t } = useTranslation();
  return (shop: Pick<ServiceShop, 'opensAt' | 'closesAt'>) =>
    isAllDay(shop)
      ? t('roadside.allDay')
      : t('roadside.hours', { opens: formatTime(shop.opensAt), closes: formatTime(shop.closesAt) });
}

interface ServiceTileProps {
  service: ServiceType;
  /** The lowest price nearby, or the usual price when nothing nearby offers it. */
  price: number;
  onPress: () => void;
  /** Present when the tile is one choice in a group. */
  selected?: boolean;
}

export function ServiceTile({ service, price, onPress, selected }: ServiceTileProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const choice = selected !== undefined;
  const label = `${service.name[locale]}, ${t('roadside.from', { price: formatRupees(price) })}`;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole={choice ? 'radio' : 'button'}
      accessibilityState={choice ? { checked: selected } : undefined}
      aria-checked={choice ? selected : undefined}
      accessibilityLabel={label}
      containerStyle={{ flexBasis: '47%', flexGrow: 1 }}
      className={`min-h-[116px] justify-between gap-3 rounded-lg border-2 p-4 ${
        selected ? 'border-primary bg-primarySoft' : 'border-border bg-surface'
      }`}
    >
      <View className="flex-row items-start justify-between">
        <ServiceIcon serviceTypeId={service.id} size={44} />
        {selected && <Icon name="success" color="primaryText" />}
      </View>
      <View className="gap-0.5">
        <Text variant="bodyStrong">{service.name[locale]}</Text>
        <Text variant="caption" color="textSecondary" tabular>
          {t('roadside.from', { price: formatRupees(price) })}
        </Text>
      </View>
    </PressableScale>
  );
}
