import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { layout } from '@/theme/tokens';

interface ContentProps {
  children: ReactNode;
  /** Leave out the side padding, for rows that scroll edge to edge. */
  bleed?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Keeps content to a readable width, centred, so wide screens get margins instead of stretched cards. */
export function Content({ children, bleed, style }: ContentProps) {
  return (
    <View
      style={[
        {
          width: '100%',
          maxWidth: layout.maxContent,
          alignSelf: 'center',
          paddingHorizontal: bleed ? 0 : layout.gutter,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
