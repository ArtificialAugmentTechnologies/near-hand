import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon } from './Icon';
import { Text } from './Text';

interface RatingBadgeProps {
  value: number;
  /** How many ratings it comes from, shown beside the badge. */
  count?: number;
}

/** A compact green "★ 4.7" pill: quick to scan in a list of cards. */
export function RatingBadge({ value, count }: RatingBadgeProps) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('common.rating', { value: value.toFixed(1) })}
      className="flex-row items-center gap-1.5"
    >
      <View className="flex-row items-center gap-0.5 rounded-md bg-successSoft px-1.5 py-0.5">
        <Icon name="star" size={12} color="successText" filled />
        <Text variant="label" color="successText" tabular>
          {value.toFixed(1)}
        </Text>
      </View>
      {count !== undefined && (
        <Text variant="caption" color="textSecondary" tabular>{`(${count})`}</Text>
      )}
    </View>
  );
}
