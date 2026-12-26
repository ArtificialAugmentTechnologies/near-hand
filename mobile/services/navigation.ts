import type { Role } from '@app/shared';
import { router } from 'expo-router';
import { useSession } from '@/store/session';

const HOMES = {
  worker: '/worker/home',
  business: '/business/dashboard',
  customer: '/customer/home',
  partner: '/partner/requests',
} as const satisfies Record<Role, string>;

/** Each role's own home. */
export const homePath = (role: Role) => HOMES[role];

/**
 * Returns to the one existing Home, or opens it, leaving no finished form behind for Back.
 * Waits a frame because switching role opens the new role's screens on the next render.
 */
export function goHome() {
  requestAnimationFrame(() => {
    const { activeRole } = useSession.getState();
    router.dismissTo(activeRole ? homePath(activeRole) : '/role');
  });
}
