import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { onGradient, radii, type ColorToken } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** The indigo gradient. Use for the one main action on a screen. */
  hero?: boolean;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  /** Hug the label instead of filling the row. */
  compact?: boolean;
}

const variants: Record<ButtonVariant, { box: string; content: ColorToken }> = {
  primary: { box: 'bg-primary', content: 'onPrimary' },
  secondary: { box: 'bg-primarySoft', content: 'primaryText' },
  ghost: { box: 'bg-transparent', content: 'primaryText' },
  danger: { box: 'bg-error', content: 'onError' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  hero = false,
  icon,
  loading = false,
  disabled = false,
  compact = false,
}: ButtonProps) {
  const { colors, textGradient, shadows, glass } = useTheme();
  const { box, content } = variants[variant];
  // Primary buttons all wear the glossy gradient; only the hero one also glows.
  const gradient = hero || variant === 'primary';
  const tint = gradient ? onGradient : colors[content];
  const inactive = disabled || loading;
  // The main action glows in its own colour; it dims with the button when unavailable.
  const glow = hero && !disabled ? { boxShadow: shadows.glow, borderRadius: radii.md } : undefined;

  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      containerStyle={[compact ? { alignSelf: 'flex-start' } : undefined, glow]}
      className={`min-h-[54px] flex-row items-center justify-center overflow-hidden rounded-md px-5 py-3 ${
        gradient ? '' : box
      } ${disabled ? 'opacity-50' : ''}`}
    >
      {gradient && (
        <>
          <LinearGradient
            colors={textGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {/* A soft sheen across the top half, like light on a glossy surface. */}
          <LinearGradient
            colors={[glass.highlight, glass.sheen[1]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 0.7 }}
            style={StyleSheet.absoluteFill}
          />
        </>
      )}
      {/* The label keeps its space while loading so the button never changes size. */}
      <View className={`shrink flex-row items-center gap-2 ${loading ? 'opacity-0' : ''}`}>
        {icon && <Icon name={icon} tint={tint} />}
        <Text variant="button" align="center" style={{ color: tint, flexShrink: 1 }}>
          {label}
        </Text>
      </View>
      {loading && (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator color={tint} />
        </View>
      )}
    </PressableScale>
  );
}
