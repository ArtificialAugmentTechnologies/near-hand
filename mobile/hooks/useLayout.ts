import { useWindowDimensions } from 'react-native';
import { layout } from '@/theme/tokens';

/** How wide the screen is, in the terms layouts care about. */
export function useLayout() {
  const { width } = useWindowDimensions();
  const tablet = width >= layout.tablet;
  const desktop = width >= layout.desktop;
  return {
    width,
    tablet,
    desktop,
    /** The usable width once content is capped and padded. */
    contentWidth: Math.min(width, layout.maxContent) - layout.gutter * 2,
    /** Columns for a grid of tiles: 2 on phones, 4 from tablets up. */
    tileColumns: tablet ? 4 : 2,
    /** Columns for a list of cards: 1 on phones, 2 on tablets, 3 on wide screens. */
    cardColumns: desktop ? 3 : tablet ? 2 : 1,
  };
}
