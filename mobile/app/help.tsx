import { router } from 'expo-router';
import { MotiView } from 'moti';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Icon, IconOrb, PressableScale, Screen, Text } from '@/components/ui';
import { useOpenSupport } from '@/hooks/useAccount';
import { transition } from '@/theme/motion';

const QUESTIONS = [
  ['q1', 'a1'],
  ['q2', 'a2'],
  ['q3', 'a3'],
  ['q4', 'a4'],
  ['q5', 'a5'],
  ['q6', 'a6'],
] as const;

function Question({
  id,
  answer,
}: {
  id: (typeof QUESTIONS)[number][0];
  answer: (typeof QUESTIONS)[number][1];
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <PressableScale
        onPress={() => setOpen(!open)}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        accessibilityLabel={t(`help.faq.${id}`)}
        haptic={false}
        className="flex-row items-center gap-3"
      >
        <Text variant="bodyStrong" style={{ flex: 1 }}>
          {t(`help.faq.${id}`)}
        </Text>
        <MotiView
          animate={{ rotate: open ? '180deg' : '0deg' }}
          transition={transition({ type: 'timing', duration: 180 })}
        >
          <Icon name="chevronDown" color="textSecondary" />
        </MotiView>
      </PressableScale>
      {open && (
        <MotiView
          from={{ opacity: 0, translateY: -4 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={transition({ type: 'timing', duration: 180 })}
        >
          <Text color="textSecondary" style={{ marginTop: 8 }}>
            {t(`help.faq.${answer}`)}
          </Text>
        </MotiView>
      )}
    </Card>
  );
}

export default function Help() {
  const { t } = useTranslation();
  const support = useOpenSupport();

  return (
    <Screen title={t('help.title')} subtitle={t('help.subtitle')} onBack={() => router.back()}>
      <Card>
        <View className="flex-row items-center gap-4">
          <IconOrb icon="support" tone="sky" size={56} />
          <View className="flex-1 gap-1">
            <Text variant="h3">{t('help.chat')}</Text>
            <Text variant="caption" color="textSecondary">
              {t('help.chatBody')}
            </Text>
          </View>
        </View>
        <View className="mt-4">
          <Button
            hero
            icon="chat"
            label={t('help.chat')}
            loading={support.isPending}
            onPress={() =>
              support.mutate(undefined, {
                onSuccess: (conversation) =>
                  router.push({ pathname: '/chat/[id]', params: { id: conversation.id } }),
              })
            }
          />
        </View>
      </Card>
      <View className="gap-3">
        <Text variant="h3">{t('help.faqTitle')}</Text>
        {QUESTIONS.map(([id, answer]) => (
          <Question key={id} id={id} answer={answer} />
        ))}
      </View>
    </Screen>
  );
}
