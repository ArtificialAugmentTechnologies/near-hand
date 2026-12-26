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
import { Icon, IconOrb, PressableScale, Text, toIconName } from '@/components/ui';
import { useLocale } from '@/i18n';
import { formatTime } from '@/services/format';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, type Tone } from '@/theme/tokens';

/** Each service keeps one colour everywhere, so riders learn it at a glance. */
const SERVICE_TONES: Record<string, Tone> = {
  tubeless_puncture: 'lilac',
  tube_puncture: 'sky',
  tyre_replacement: 'peach',
  air_fill: 'mint',
};
export const serviceTone = (serviceTypeId: string): Tone => SERVICE_TONES[serviceTypeId] ?? 'lilac';

/** The glossy orb used for a service everywhere. */
export function ServiceIcon({
  serviceTypeId,
  size = 48,
}: {
  serviceTypeId: string;
  size?: number;
}) {
  return (
    <IconOrb
      icon={toIconName(serviceTypeById(serviceTypeId)?.icon ?? 'wrench')}
      tone={serviceTone(serviceTypeId)}
      size={size}
    />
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

/** A soft disc of the tile's colour peeking in from the corner, for depth. */
export function TileGlow({ color }: { color: string }) {
  const { scheme } = useTheme();
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={{
        position: 'absolute',
        right: -36,
        bottom: -48,
        width: 132,
        height: 132,
        borderRadius: 66,
        backgroundColor: color,
        // Bright colour on a dark tile stands out far more, so it is fainter at night.
        opacity: scheme === 'dark' ? 0.1 : 0.24,
      }}
    />
  );
}

/** A pastel tile in the service's own colour. As a choice, the picked one gets a ring and a tick. */
export function ServiceTile({ service, price, onPress, selected }: ServiceTileProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { tones, colors, shadows } = useTheme();
  const tone = tones[serviceTone(service.id)];
  const choice = selected !== undefined;
  const label = `${service.name[locale]}, ${t('roadside.from', { price: formatRupees(price) })}`;
  const ink = { color: tone.ink };

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole={choice ? 'radio' : 'button'}
      accessibilityState={choice ? { checked: selected } : undefined}
      aria-checked={choice ? selected : undefined}
      accessibilityLabel={label}
      containerStyle={{
        flexBasis: '47%',
        flexGrow: 1,
        borderRadius: radii.lg,
        boxShadow: selected ? shadows.raised : shadows.card,
      }}
      className="min-h-[132px] flex-1 justify-between gap-4 overflow-hidden rounded-lg p-4"
      style={{
        backgroundColor: tone.bg,
        borderWidth: 2,
        borderColor: selected ? colors.primary : tone.bg,
      }}
    >
      <TileGlow color={tone.orb[0]} />
      <View className="flex-row items-start justify-between">
        <ServiceIcon serviceTypeId={service.id} size={48} />
        {selected && <Icon name="success" color="primaryText" />}
      </View>
      <View className="gap-0.5">
        <Text variant="bodyStrong" style={ink}>
          {service.name[locale]}
        </Text>
        <Text variant="caption" tabular style={ink}>
          {t('roadside.from', { price: formatRupees(price) })}
        </Text>
      </View>
    </PressableScale>
  );
}
