import type { Tone } from '@/theme/tokens';
import type { Scene } from './SceneArt';

export { CategoryBubbles, type Bubble } from './CategoryBubbles';
export { PromoCarousel, type Banner } from './PromoCarousel';
export { SceneArt, SCENES, type Scene } from './SceneArt';
export { useBanners } from './useBanners';

/** The picture and pastel tone for each vertical. Unknown verticals fall back to the team. */
const VERTICAL_ART: Record<string, { scene: Scene; tone: Tone }> = {
  catering: { scene: 'catering', tone: 'peach' },
  sweet_shop: { scene: 'sweets', tone: 'rose' },
  vehicle_service: { scene: 'scooter', tone: 'mint' },
};

export const verticalArt = (id: string) => VERTICAL_ART[id] ?? { scene: 'team', tone: 'lilac' };
