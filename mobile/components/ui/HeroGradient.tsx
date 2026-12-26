import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient } from '@/theme/tokens';

interface HeroGradientProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const SPARKLES = [
  { x: '82%', y: 18, r: 1.6 },
  { x: '68%', y: 46, r: 1 },
  { x: '92%', y: 74, r: 1.2 },
  { x: '58%', y: 22, r: 0.9 },
  { x: '76%', y: 104, r: 0.8 },
] as const;

/**
 * The brand header: the indigo gradient with a soft light source in one corner, a deeper glow in
 * the other and a few sparkles. Everything on top stays on the deep `textGradient`, so white text
 * keeps its contrast.
 */
export function HeroGradient({ children, style }: HeroGradientProps) {
  const { textGradient, scheme } = useTheme();

  return (
    <LinearGradient
      colors={textGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ overflow: 'hidden' }, style]}
    >
      <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id={`hero-light-${scheme}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={onGradient} stopOpacity={0.22} />
              <Stop offset="1" stopColor={onGradient} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="100%" cy="0" r="190" fill={`url(#hero-light-${scheme})`} />
          <Circle cx="0" cy="100%" r="150" fill={`url(#hero-light-${scheme})`} opacity={0.45} />
          {SPARKLES.map((sparkle, index) => (
            <Circle
              key={index}
              cx={sparkle.x}
              cy={sparkle.y}
              r={sparkle.r}
              fill={onGradient}
              opacity={0.7}
            />
          ))}
        </Svg>
      </View>
      {children}
    </LinearGradient>
  );
}
