import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Card, Screen, Text } from '@/components/ui';
import { LEGAL_DOCS } from '@/content/legal';
import { useLocale } from '@/i18n';

export default function Legal() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const { t } = useTranslation();
  const locale = useLocale();
  const kind = doc === 'privacy' ? 'privacy' : 'terms';
  const content = LEGAL_DOCS[kind];
  const updated = new Date(content.updated).toLocaleDateString(`${locale}-IN`, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <Screen
      title={t(`legal.${kind}`)}
      subtitle={t('legal.updated', { date: updated })}
      onBack={() => router.back()}
    >
      <View className="gap-2 self-start">
        <Badge tone="warning" icon="alert" label={t('legal.draft')} />
      </View>
      {locale !== 'en' && (
        <Text variant="caption" color="textSecondary">
          {t('legal.englishOnly')}
        </Text>
      )}
      <Card>
        <View className="gap-5">
          {content.sections.map((section) => (
            <View key={section.heading} className="gap-1">
              {/* English text is set in the English font whatever the app language. */}
              <Text variant="h3">{section.heading}</Text>
              <Text color="textSecondary">{section.body}</Text>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}
