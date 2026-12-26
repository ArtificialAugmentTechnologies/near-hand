import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';

export default function CustomerLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="request" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
