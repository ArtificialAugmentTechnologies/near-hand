import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { PressableScale } from './PressableScale';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Coloured strip on the leading edge: the vertical's accent. */
  stripe?: string;
}

/** White and softly lit by day; frosted glass at night. */
export function Card({ children, onPress, accessibilityLabel, stripe }: CardProps) {
  const { shadows, glass } = useTheme();
  const body = (
    <View
      className="flex-row overflow-hidden rounded-lg"
      style={{ backgroundColor: glass.fill, borderWidth: 1, borderColor: glass.edge }}
    >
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
