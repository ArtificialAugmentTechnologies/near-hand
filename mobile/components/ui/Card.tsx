import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, type Tone } from '@/theme/tokens';
import { PressableScale } from './PressableScale';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Coloured strip on the leading edge: the vertical's accent. */
  stripe?: string;
  /** A pastel tile instead of glass, with a soft glow of its colour in the corner. */
  tone?: Tone;
}

/** Frosted glass over the screen's backdrop, or a pastel tile when given a tone. */
export function Card({ children, onPress, accessibilityLabel, stripe, tone }: CardProps) {
  const { shadows, glass, tones, scheme } = useTheme();
  const tile = tone ? tones[tone] : undefined;
  const body = (
    <View
      className="flex-row overflow-hidden rounded-lg"
      style={{
        backgroundColor: tile?.bg ?? glass.fill,
        borderWidth: 1,
        borderColor: tile ? glass.highlight : glass.edge,
      }}
    >
      {tile && (
        <View
          pointerEvents="none"
          aria-hidden
          style={{
            position: 'absolute',
            top: -60,
            right: -50,
            width: 170,
            height: 170,
            borderRadius: 85,
            backgroundColor: tile.orb[0],
            opacity: scheme === 'dark' ? 0.16 : 0.32,
          }}
        />
      )}
      <LinearGradient
        colors={glass.sheen}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {stripe && <View style={{ width: 4, backgroundColor: stripe }} />}
      <View className="flex-1 p-4">{children}</View>
    </View>
  );
  // The shadow sits on an outer box because `overflow-hidden` would clip it.
  const shadow = { boxShadow: shadows.card, borderRadius: radii.lg };

  if (!onPress) return <View style={shadow}>{body}</View>;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      containerStyle={shadow}
    >
      {body}
    </PressableScale>
  );
}
