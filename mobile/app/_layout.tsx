import '../global.css';
import '@/i18n';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AnimatedSplash } from '@/components/features/AnimatedSplash';
import { OfflineBanner } from '@/components/features/OfflineBanner';
import { ToastHost } from '@/components/ui';
import { useSession } from '@/store/session';
import { useSettings } from '@/store/settings';
import { fontAssets } from '@/theme/fonts';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const settingsLoaded = useSyncExternalStore(
    useSettings.persist.onFinishHydration,
    useSettings.persist.hasHydrated,
  );
  const sessionLoaded = useSyncExternalStore(
    useSession.persist.onFinishHydration,
    useSession.persist.hasHydrated,
  );
  const [splashDone, setSplashDone] = useState(false);
  const finishSplash = useCallback(() => setSplashDone(true), []);
  // If fonts fail, carry on with the phone's own rather than hang on the splash screen.
  const ready = (fontsLoaded || fontError !== null) && settingsLoaded && sessionLoaded;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <BottomSheetModalProvider>
              <Navigator />
              <OfflineBanner />
              <ToastHost />
            </BottomSheetModalProvider>
          </QueryClientProvider>
          {!splashDone && <AnimatedSplash onDone={finishSplash} />}
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Navigator() {
  const { colors, scheme } = useTheme();
  const signedIn = useSession((state) => state.user !== null);
  const activeRole = useSession((state) => state.activeRole);

  useEffect(() => {
    // Stops a white flash behind the keyboard and between screens in dark mode.
    void SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" />
        {/* Readable before signing in, e.g. from the login screen. */}
        <Stack.Screen name="legal/[doc]" />
        <Stack.Screen name="help" />
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(setup)" />
          <Stack.Screen name="job/[id]" />
          <Stack.Screen name="messages" />
          <Stack.Screen name="chat/[id]" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="wallet" />
          <Stack.Screen name="reviews" />
          <Stack.Screen name="referral" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="delete-account" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && activeRole === 'worker'}>
          <Stack.Screen name="worker" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && activeRole === 'business'}>
          <Stack.Screen name="business" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && activeRole === 'customer'}>
          <Stack.Screen name="customer" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && activeRole === 'partner'}>
          <Stack.Screen name="partner" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
