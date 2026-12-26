import { memo, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewProps } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, type Orb } from '@/theme/tokens';

/** Same stars on every screen and every render: a fixed pseudo-random sequence. */
function starField(count: number) {
  let seed = 7;
  const next = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: count }, () => ({
    x: next(),
    // Mostly in the top half, where the sky would be.
    y: next() ** 1.6,
    r: 0.5 + next() * 0.9,
    o: 0.15 + next() * 0.35,
  }));
}

const STARS = starField(40);

/**
 * The ambient layer behind a screen: a soft gradient with glows of colour, and stars at night.
 * Drawn once as a static SVG, so it costs nothing while scrolling.
 */
export const Backdrop = memo(function Backdrop() {
  const { backdrop, scheme } = useTheme();
  const { width, height } = useWindowDimensions();
  const size = Math.max(width, 1);

  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={`base-${scheme}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={backdrop.base[0]} />
            <Stop offset="1" stopColor={backdrop.base[1]} />
          </LinearGradient>
          {backdrop.orbs.map((orb: Orb, index) => (
            <RadialGradient key={index} id={`orb-${scheme}-${index}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={orb.color} stopOpacity={orb.opacity} />
              <Stop offset="0.55" stopColor={orb.color} stopOpacity={orb.opacity * 0.35} />
              <Stop offset="1" stopColor={orb.color} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#base-${scheme})`} />
        {backdrop.orbs.map((orb: Orb, index) => (
          <Circle
            key={index}
            cx={orb.x * width}
            cy={orb.y * height}
            r={orb.r * size}
            fill={`url(#orb-${scheme}-${index})`}
          />
        ))}
        {STARS.slice(0, backdrop.stars).map((star, index) => (
          <Circle
            key={`s${index}`}
            cx={star.x * width}
            cy={star.y * height * 0.7}
            r={star.r}
            fill={onGradient}
            opacity={star.o}
          />
        ))}
      </Svg>
    </View>
  );
});

interface PageProps extends ViewProps {
  children?: ReactNode;
  className?: string;
}

/** A screen's root: fills the screen and paints the ambient backdrop behind its content. */
export function Page({ children, className = '', ...rest }: PageProps) {
  return (
    <View className={`flex-1 ${className}`} {...rest}>
      <Backdrop />
      {children}
    </View>
  );
}
