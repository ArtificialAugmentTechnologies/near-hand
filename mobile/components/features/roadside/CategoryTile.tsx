import { formatRupees, type ServiceType } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, Photo, PressableScale, Text } from '@/components/ui';
import { useLocale } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { servicePhoto } from './servicePhotos';
import { serviceTone } from './ServiceParts';

interface CategoryTileProps {
  service: ServiceType;
  /** The lowest price nearby, or the usual price when nothing nearby offers it. */
  price: number;
  onPress: () => void;
  /** Present when the tile is one choice in a group. */
  selected?: boolean;
}

/** A service as a photo with its name and starting price underneath, in the service's own colour. */
export function CategoryTile({ service, price, onPress, selected }: CategoryTileProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { tones, colors, shadows } = useTheme();
  const tone = tones[serviceTone(service.id)];
  const choice = selected !== undefined;
  const priceText = t('roadside.from', { price: formatRupees(price) });

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole={choice ? 'radio' : 'button'}
      accessibilityState={choice ? { checked: selected } : undefined}
      aria-checked={choice ? selected : undefined}
      accessibilityLabel={`${service.name[locale]}, ${priceText}`}
      containerStyle={{
        flex: 1,
        borderRadius: radii.lg,
        boxShadow: selected ? shadows.raised : shadows.card,
      }}
      className="flex-1 overflow-hidden rounded-lg"
      style={{
        backgroundColor: tone.bg,
        borderWidth: 2,
        borderColor: selected ? colors.primary : tone.bg,
      }}
    >
      <Photo source={servicePhoto(service.id)} style={{ aspectRatio: 16 / 10, width: '100%' }} />
      {selected && (
        <View className="absolute right-2 top-2 rounded-full bg-surface p-0.5">
          <Icon name="success" color="primaryText" />
        </View>
      )}
      <View className="gap-0.5 px-3 pb-3 pt-2.5">
        <Text variant="bodyStrong" numberOfLines={2} style={{ color: tone.ink }}>
          {service.name[locale]}
        </Text>
        <Text variant="caption" tabular style={{ color: tone.ink }}>
          {priceText}
        </Text>
      </View>
    </PressableScale>
  );
}
