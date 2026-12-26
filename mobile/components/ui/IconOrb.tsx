import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, type Tone } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';

interface IconOrbProps {
  icon: IconName;
  tone: Tone;
  size?: number;
}

/**
 * A glossy, clay-like sphere carrying an icon: a gradient body, a highlight up top and a glow of
 * its own colour underneath. Gives tiles the soft 3D feel without image files.
 */
export function IconOrb({ icon, tone, size = 52 }: IconOrbProps) {
  const { tones } = useTheme();
  const { orb, glow } = tones[tone];
  const radius = size * 0.34;

  return (
    <View
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        boxShadow: `0px ${size * 0.16}px ${size * 0.36}px ${glow}`,
      }}
    >
      <View style={{ flex: 1, borderRadius: radius, overflow: 'hidden' }}>
        <LinearGradient
          colors={orb}
          start={{ x: 0.15, y: 0 }}
          end={{ x: 0.85, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {/* The shine: a pale lens across the upper left. */}
        <View
          style={{
            position: 'absolute',
            top: size * 0.06,
            left: size * 0.1,
            width: size * 0.62,
            height: size * 0.36,
            borderRadius: size,
            backgroundColor: onGradient,
            opacity: 0.22,
            transform: [{ rotate: '-18deg' }],
          }}
        />
        <View className="flex-1 items-center justify-center">
          <Icon name={icon} size={size * 0.46} tint={onGradient} />
        </View>
      </View>
    </View>
  );
}
