import { Image, type ImageSource } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { durations } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';

interface PhotoProps {
  source: ImageSource | number;
  style?: StyleProp<ViewStyle>;
  /** Shown if the picture fails to load. */
  fallbackIcon?: IconName;
}

/**
 * A picture that fades in over a soft placeholder and falls back to an icon if it can't load.
 * Decorative: label the card around it, not the picture.
 */
export function Photo({ source, style, fallbackIcon = 'image' }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  return (
    <View aria-hidden className="overflow-hidden bg-surfaceAlt" style={style}>
      {failed ? (
        <View style={StyleSheet.absoluteFill} className="items-center justify-center">
          <Icon name={fallbackIcon} size={28} color="textSecondary" />
        </View>
      ) : (
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={durations.base}
          cachePolicy="memory-disk"
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}
