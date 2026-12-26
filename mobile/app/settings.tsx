import { LOCALE_NAMES, LOCALES } from '@app/shared';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { MenuGroup } from '@/components/features/AccountMenu';
import { MenuRow } from '@/components/features/MenuRow';
import {
  BottomSheet,
  Chip,
  Icon,
  Screen,
  SegmentedControl,
  Text,
  Toggle,
  type IconName,
} from '@/components/ui';
import { useLocale } from '@/i18n';
import { ALERT_TOPICS, useSettings, type AlertTopic } from '@/store/settings';

const ALERT_ICONS: Record<AlertTopic, IconName> = {
  work: 'job',
  messages: 'chat',
  payments: 'wallet',
  offers: 'gift',
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View className="gap-2">
    <Text variant="label" color="textSecondary">
      {title}
    </Text>
    <MenuGroup>{children}</MenuGroup>
  </View>
);

export default function Settings() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { themeMode, setThemeMode, setLanguage, alerts, setAlert } = useSettings();
  const [sheet, setSheet] = useState<'language' | 'theme' | null>(null);
  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen title={t('settings.title')} onBack={() => router.back()}>
      <Section title={t('settings.preferences')}>
        <MenuRow
          icon="languages"
          label={t('profile.language')}
          value={LOCALE_NAMES[locale]}
          onPress={() => setSheet('language')}
        />
        <MenuRow
          icon="palette"
          label={t('theme.title')}
          value={t(`theme.${themeMode}`)}
          onPress={() => setSheet('theme')}
        />
      </Section>

      <View className="gap-2">
        <Text variant="label" color="textSecondary">
          {t('settings.alerts')}
        </Text>
        <MenuGroup>
          {ALERT_TOPICS.map((topic) => (
            <View key={topic} className="min-h-[56px] flex-row items-center gap-3 px-4 py-2">
              <View className="h-10 w-10 items-center justify-center rounded-sm bg-primarySoft">
                <Icon name={ALERT_ICONS[topic]} size={20} color="primaryText" />
              </View>
              <Text variant="bodyStrong" style={{ flex: 1 }}>
                {t(`settings.alert.${topic}`)}
              </Text>
              <Toggle
                value={alerts[topic]}
                onChange={(on) => setAlert(topic, on)}
                accessibilityLabel={t(`settings.alert.${topic}`)}
              />
            </View>
          ))}
        </MenuGroup>
        <Text variant="caption" color="textSecondary">
          {t('settings.alertsBody')}
        </Text>
      </View>

      <Section title={t('settings.support')}>
        <MenuRow icon="help" label={t('help.title')} onPress={() => router.push('/help')} />
        <MenuRow
          icon="document"
          label={t('legal.terms')}
          onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })}
        />
        <MenuRow
          icon="shield"
          label={t('legal.privacy')}
          onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })}
        />
      </Section>

      <Section title={t('settings.account')}>
        <MenuRow icon="swap" label={t('home.switchRole')} onPress={() => router.push('/role')} />
        <MenuRow
          icon="trash"
          label={t('deleteAccount.title')}
          onPress={() => router.push('/delete-account')}
        />
      </Section>

      <Text variant="caption" color="textSecondary" align="center">
        {t('settings.version', { version })}
      </Text>

      <BottomSheet
        open={sheet === 'language'}
        onClose={() => setSheet(null)}
        title={t('profile.language')}
      >
        <View className="flex-row flex-wrap gap-2">
          {LOCALES.map((code) => (
            <Chip
              key={code}
              label={LOCALE_NAMES[code]}
              selected={code === locale}
              onPress={() => setLanguage(code)}
            />
          ))}
        </View>
      </BottomSheet>
      <BottomSheet open={sheet === 'theme'} onClose={() => setSheet(null)} title={t('theme.title')}>
        <SegmentedControl
          accessibilityLabel={t('theme.title')}
          value={themeMode}
          onChange={setThemeMode}
          options={(['system', 'light', 'dark'] as const).map((value) => ({
            value,
            label: t(`theme.${value}`),
          }))}
        />
      </BottomSheet>
    </Screen>
  );
}
