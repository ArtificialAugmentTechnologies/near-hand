import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup } from 'expo-router/testing-library';
import { useState, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '@/i18n';
import { mockAuthApi } from '@/services/mock/auth';
import { useSession } from '@/store/session';
import { ThemeProvider } from '@/theme/ThemeProvider';

/** Shared set-up for the roadside screen tests. */

export const USER = 'user-9876543210';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

let clock = 0;
/** Moves the mock clock on. renderRouter starts its fake timers from whatever this says. */
export const advance = (ms: number) => {
  clock += ms;
  jest.spyOn(Date, 'now').mockReturnValue(clock);
};

/** Signs in a user who is both a rider and a shop, with nothing else stored. */
export function setUpRoadside() {
  beforeEach(async () => {
    clock = Date.now();
    advance(0);
    await AsyncStorage.clear();
    await mockAuthApi.saveProfile(USER, 'customer', {
      name: 'Priya',
      localityId: 'fairlands',
      vehicleNumber: 'TN30AB1234',
      vehicleModel: 'Honda Activa',
    });
    const user = await mockAuthApi.saveProfile(USER, 'partner', {
      shopName: 'Test Tyres',
      ownerName: 'Selvam',
      address: '1 Cherry Road, Salem',
      localityId: 'hasthampatti',
      services: [{ serviceTypeId: 'tubeless_puncture', price: 140 }],
      opensAt: 0,
      closesAt: 1440,
      serviceRadiusKm: 6,
    });
    useSession.setState({ user, activeRole: 'customer' });
  });
  afterEach(async () => {
    await cleanup();
    jest.restoreAllMocks();
    // renderRouter turns on fake timers and leaves them on, which would stall the next set-up.
    jest.useRealTimers();
  });
}
