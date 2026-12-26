import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { DEMO_MODE } from '@/config/app';
import { onGradient, onGradientGlass } from '@/theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';

/**
 * Says the shops, prices and ratings on screen are examples. Shown wherever demo data is, and
 * renders nothing once real data arrives.
 */
export function DemoBadge({ onHero = false }: { onHero?: boolean }) {
  const { t } = useTranslation();
  if (!DEMO_MODE) return null;
  const tint = onHero ? { color: onGradient } : undefined;
  return (
    <View
      accessible
      accessibilityLabel={t('demo.hint')}
      className={`min-h-[28px] flex-row items-center gap-1.5 self-start rounded-full px-3 py-1 ${onHero ? '' : 'bg-warningSoft'}`}
      style={
        onHero
          ? { backgroundColor: onGradientGlass.fill, borderWidth: 1, borderColor: onGradientGlass.edge }
          : undefined
      }
    >
      <Icon name="info" size={14} color="warningText" tint={onHero ? onGradient : undefined} />
      <Text variant="label" color="warningText" style={tint}>
        {t('demo.badge')}
      </Text>
    </View>
  );
}
