import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { heroGlows, onGradient } from '@/theme/tokens';

interface HeroGradientProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const SPARKLES = [
  { x: '82%', y: 18, r: 1.8 },
  { x: '68%', y: 46, r: 1.1 },
  { x: '92%', y: 74, r: 1.3 },
  { x: '58%', y: 22, r: 1 },
  { x: '76%', y: 104, r: 0.9 },
  { x: '40%', y: 12, r: 0.8 },
  { x: '88%', y: 140, r: 1 },
] as const;

/**
 * The brand header: indigo through violet to magenta, lit by a bright source in one corner and
 * warm and cool glows drifting through it, with a few sparkles. Every stop of the gradient is deep
 * enough for white text, and the glows are kept faint enough not to change that.
 */
export function HeroGradient({ children, style }: HeroGradientProps) {
  const { textGradient, scheme } = useTheme();
  const id = (name: string) => `hero-${name}-${scheme}`;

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
            <RadialGradient id={id('light')} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={onGradient} stopOpacity={0.3} />
              <Stop offset="1" stopColor={onGradient} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id={id('warm')} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={heroGlows.warm} stopOpacity={0.35} />
              <Stop offset="1" stopColor={heroGlows.warm} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id={id('cool')} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={heroGlows.cool} stopOpacity={0.3} />
              <Stop offset="1" stopColor={heroGlows.cool} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="100%" cy="0" r="210" fill={`url(#${id('light')})`} />
          <Circle cx="8%" cy="100%" r="170" fill={`url(#${id('cool')})`} />
          <Circle cx="78%" cy="100%" r="150" fill={`url(#${id('warm')})`} />
          {SPARKLES.map((sparkle, index) => (
            <Circle
              key={index}
              cx={sparkle.x}
              cy={sparkle.y}
              r={sparkle.r}
              fill={onGradient}
              opacity={0.8}
            />
          ))}
        </Svg>
      </View>
      {children}
    </LinearGradient>
  );
}
