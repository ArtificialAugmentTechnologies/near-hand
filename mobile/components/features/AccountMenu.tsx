import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { useUnreadCount } from '@/hooks/useAccount';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { MenuRow } from './MenuRow';

export function MenuGroup({ children }: { children: ReactNode }) {
  const { glass, shadows } = useTheme();
  return (
    <View
      className="overflow-hidden rounded-lg py-1"
      style={{
        backgroundColor: glass.fill,
        borderWidth: 1,
        borderColor: glass.edge,
        boxShadow: shadows.card,
      }}
    >
      {children}
    </View>
  );
}

/** The part of a profile tab that is the same for every role. */
export function AccountMenu() {
  const { t } = useTranslation();
  const unread = useUnreadCount();
  const role = useSession((state) => state.activeRole);
  const signOut = useSession((state) => state.signOut);
  // Workers and businesses have a Chat tab; riders and shops reach messages from here.
  const messagesHere = role === 'customer' || role === 'partner';

  return (
    <>
      <MenuGroup>
        <MenuRow
          icon="bell"
          label={t('notify.title')}
          value={unread ? t('notify.unread', { count: unread }) : undefined}
          onPress={() => router.push('/notifications')}
        />
        {messagesHere && (
          <MenuRow icon="chat" label={t('chat.title')} onPress={() => router.push('/messages')} />
        )}
        <MenuRow icon="wallet" label={t('wallet.title')} onPress={() => router.push('/wallet')} />
        <MenuRow icon="star" label={t('reviews.title')} onPress={() => router.push('/reviews')} />
        <MenuRow icon="gift" label={t('referral.title')} onPress={() => router.push('/referral')} />
      </MenuGroup>
      <MenuGroup>
        <MenuRow
          icon="settings"
          label={t('settings.title')}
          onPress={() => router.push('/settings')}
        />
        <MenuRow icon="help" label={t('help.title')} onPress={() => router.push('/help')} />
        <MenuRow icon="swap" label={t('home.switchRole')} onPress={() => router.push('/role')} />
      </MenuGroup>
      <Button
        variant="ghost"
        icon="logout"
        label={t('home.logout')}
        onPress={() => void signOut().then(() => router.replace('/'))}
      />
    </>
  );
}
