import { formatRupees, REFERRAL_REWARD, type Role } from '@app/shared';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { offerPhotos } from '@/components/features/roadside/servicePhotos';
import type { BannerTone } from '@/theme/tokens';
import type { Banner } from './PromoCarousel';
import type { Scene } from './SceneArt';

interface Slot {
  id:
    | 'season'
    | 'sweets'
    | 'refer'
    | 'pay'
    | 'help'
    | 'price'
    | 'shops'
    | 'post'
    | 'talent'
    | 'plans'
    | 'online';
  scene: Scene;
  tone: BannerTone;
  href: Href;
  photo?: number;
}

/** Each banner leads to a screen that exists; none promises an offer the app doesn't have. */
const SLOTS: Record<Role, Slot[]> = {
  worker: [
    { id: 'season', scene: 'catering', tone: 'violet', href: '/worker/search' },
    { id: 'sweets', scene: 'sweets', tone: 'coral', href: '/worker/search' },
    { id: 'pay', scene: 'wallet', tone: 'blue', href: '/wallet' },
    { id: 'refer', scene: 'gift', tone: 'teal', href: '/referral' },
  ],
  customer: [
    { id: 'help', scene: 'scooter', tone: 'violet', href: '/customer/request' },
    { id: 'price', scene: 'tyre', tone: 'coral', href: '/customer/request' },
    {
      id: 'shops',
      scene: 'tyre',
      tone: 'teal',
      href: '/customer/shops',
      photo: offerPhotos.roadsideShop,
    },
    { id: 'refer', scene: 'gift', tone: 'blue', href: '/referral' },
  ],
  business: [
    { id: 'post', scene: 'clipboard', tone: 'violet', href: '/business/post' },
    { id: 'talent', scene: 'team', tone: 'teal', href: '/business/talent' },
    { id: 'plans', scene: 'wallet', tone: 'coral', href: '/business/plans' },
  ],
  partner: [
    { id: 'online', scene: 'scooter', tone: 'violet', href: '/partner/earnings' },
    { id: 'pay', scene: 'wallet', tone: 'teal', href: '/wallet' },
    { id: 'refer', scene: 'gift', tone: 'coral', href: '/referral' },
  ],
};

export function useBanners(role: Role): Banner[] {
  const { t } = useTranslation();
  const amount = formatRupees(REFERRAL_REWARD);
  return SLOTS[role].map(({ id, scene, tone, href, photo }) => ({
    id,
    scene,
    tone,
    photo,
    title: t(`promo.${id}.title`, { amount }),
    body: t(`promo.${id}.body`),
    cta: t(`promo.${id}.cta`),
    onPress: () => router.push(href),
  }));
}
