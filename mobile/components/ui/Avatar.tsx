import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient } from '@/theme/tokens';
import { Text } from './Text';

const sizes = { sm: 36, md: 48, lg: 88 } as const;
/** The large one sits in a soft halo of the brand colour. */
const HALO = 5;

/** First letters of the first and last words. Splits by character, not code unit. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked
    .map((word) => Array.from(word ?? '')[0] ?? '')
    .join('')
    .toUpperCase();
}

interface AvatarProps {
  name: string;
  uri?: string;
  size?: keyof typeof sizes;
  online?: boolean;
}

/** A photo, or white initials on the brand gradient, with a thin light rim. */
export function Avatar({ name, uri, size = 'md', online }: AvatarProps) {
  const { textGradient, decorGradient, shadows } = useTheme();
  const dimension = sizes[size];
  const halo = size === 'lg';

  const face = (
    <View
      className="h-full w-full items-center justify-center overflow-hidden rounded-full"
      style={{ borderWidth: 2, borderColor: onGradient }}
    >
      {uri ? (
        <Image source={uri} style={{ width: '100%', height: '100%' }} transition={150} />
      ) : (
        <>
          <LinearGradient
            colors={textGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text
            variant={size === 'lg' ? 'h1' : size === 'md' ? 'bodyStrong' : 'label'}
            accessibilityRole="none"
            style={{ color: onGradient }}
          >
            {initials(name)}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
      style={{ width: dimension, height: dimension }}
    >
      {halo ? (
        <View
          className="h-full w-full overflow-hidden rounded-full"
          style={{ padding: HALO, boxShadow: shadows.glow }}
        >
          <LinearGradient
            colors={decorGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {face}
        </View>
      ) : (
        face
      )}
      {online && (
        <View className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full border-2 border-surface bg-success" />
      )}
    </View>
  );
}
