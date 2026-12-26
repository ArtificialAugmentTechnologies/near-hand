/**
 * Photos for each service. Sources and licences are in ASSETS.md at the repo root: keep it in step
 * when a photo changes.
 */
import roadsideShop from '@/assets/photos/offer-roadside-shop.jpg';
import air from '@/assets/photos/service-air.jpg';
import tube from '@/assets/photos/service-tube.jpg';
import tubeless from '@/assets/photos/service-tubeless.jpg';
import tyre from '@/assets/photos/service-tyre.jpg';

const PHOTOS: Record<string, number> = {
  tubeless_puncture: tubeless,
  tube_puncture: tube,
  tyre_replacement: tyre,
  air_fill: air,
};

export const servicePhoto = (serviceTypeId: string): number => PHOTOS[serviceTypeId] ?? tube;

export const offerPhotos = { roadsideShop };
