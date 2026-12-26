import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Locale } from '@app/shared';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'system' | 'light' | 'dark';

export const ALERT_TOPICS = ['work', 'messages', 'payments', 'offers'] as const;
export type AlertTopic = (typeof ALERT_TOPICS)[number];

interface SettingsState {
  themeMode: ThemeMode;
  /** `null` follows the phone's language. */
  language: Locale | null;
  onboardingSeen: boolean;
  /** Which kinds of push alert the user wants. Kept on the phone until real push (Phase 7). */
  alerts: Record<AlertTopic, boolean>;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (language: Locale) => void;
  finishOnboarding: () => void;
  setAlert: (topic: AlertTopic, on: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'system',
      language: null,
      onboardingSeen: false,
      alerts: { work: true, messages: true, payments: true, offers: false },
      setThemeMode: (themeMode) => set({ themeMode }),
      setLanguage: (language) => set({ language }),
      finishOnboarding: () => set({ onboardingSeen: true }),
      setAlert: (topic, on) => set((state) => ({ alerts: { ...state.alerts, [topic]: on } })),
    }),
    { name: 'settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
