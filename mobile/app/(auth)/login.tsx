import { phoneSchema } from '@app/shared';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Input, Screen, showToast, Text } from '@/components/ui';
import { authApi } from '@/services/api';
import { errorCode } from '@/services/errors';

/** Trans fills in the children: the link words in the reader's language. */
function LegalLink({ doc, children }: { doc: 'terms' | 'privacy'; children?: ReactNode }) {
  return (
    <Text
      variant="caption"
      color="primaryText"
      accessibilityRole="link"
      onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc } })}
      style={{ textDecorationLine: 'underline' }}
    >
      {children}
    </Text>
  );
}

export default function Login() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [invalid, setInvalid] = useState(false);

  const requestOtp = useMutation({
    mutationFn: authApi.requestOtp,
    onSuccess: (_result, sentTo) => router.push({ pathname: '/otp', params: { phone: sentTo } }),
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
  });

  const submit = () => {
    const valid = phoneSchema.safeParse(phone).success;
    setInvalid(!valid);
    if (valid && !requestOtp.isPending) requestOtp.mutate(phone);
  };

  return (
    <Screen
      title={t('login.title')}
      subtitle={t('login.subtitle')}
      footer={
        <View className="gap-3">
          <Button hero label={t('login.send')} onPress={submit} loading={requestOtp.isPending} />
          <Text variant="caption" color="textSecondary" align="center">
            <Trans
              i18nKey="login.agree"
              components={{
                terms: <LegalLink doc="terms" />,
                privacy: <LegalLink doc="privacy" />,
              }}
            />
          </Text>
        </View>
      }
    >
      <Input
        label={t('login.phone')}
        prefix="+91"
        icon="phone"
        value={phone}
        onChangeText={(text) => {
          // Autofill and paste often include the country code or spaces.
          const digits = text.replace(/\D/g, '');
          setPhone(digits.length > 10 ? digits.replace(/^(91|0)/, '').slice(0, 10) : digits);
          setInvalid(false);
        }}
        onSubmitEditing={submit}
        error={invalid ? t('errors.phone') : undefined}
        keyboardType="phone-pad"
        autoComplete="tel"
        returnKeyType="done"
        autoFocus
      />
    </Screen>
  );
}
