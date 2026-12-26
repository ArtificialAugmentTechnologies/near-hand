import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { AnimatePresence, MotiView } from 'moti';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Text } from '@/components/ui';
import { transition } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

// React Query pauses requests while offline and retries them when the connection returns.
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => setOnline(state.isConnected !== false)),
);

/** A small pill at the top while there is no connection. Saved data stays on screen meanwhile. */
export function OfflineBanner() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { shadows } = useTheme();
  const [offline, setOffline] = useState(false);

  useEffect(() => NetInfo.addEventListener((state) => setOffline(state.isConnected === false)), []);

  return (
    <AnimatePresence>
      {offline && (
        <MotiView
          key="offline"
          from={{ opacity: 0, translateY: -16 }}
          animate={{ opacity: 1, translateY: 0 }}
          exit={{ opacity: 0, translateY: -16 }}
          transition={transition({ type: 'timing', duration: 220 })}
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: insets.top + spacing[2],
            left: spacing[4],
            right: spacing[4],
            alignItems: 'center',
          }}
        >
          <View
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            className="flex-row items-center gap-2 bg-textPrimary px-4 py-2"
            style={{ borderRadius: radii.full, boxShadow: shadows.raised }}
          >
            <Icon name="offline" size={16} color="background" />
            <Text variant="label" color="background">
              {t('offline.banner')}
            </Text>
          </View>
        </MotiView>
      )}
    </AnimatePresence>
  );
}
