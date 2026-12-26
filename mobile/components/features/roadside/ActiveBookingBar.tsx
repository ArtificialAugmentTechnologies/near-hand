import type { ServiceRequest } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { durations, radii } from '@/theme/tokens';
import { useRequestHeadline } from './ActiveRequestCard';
import { ServiceIcon } from './ServiceParts';

/** Pinned above the tab bar while a mechanic is on the job: one tap back to tracking. */
export function ActiveBookingBar({ request, bottom }: { request: ServiceRequest; bottom: number }) {
  const { t } = useTranslation();
  const { glass, shadows, colors } = useTheme();
  const headline = useRequestHeadline()(request);

  return (
    <Animated.View
      entering={FadeInDown.duration(durations.slow)}
      exiting={FadeOutDown.duration(durations.base)}
      style={{ position: 'absolute', left: 0, right: 0, bottom, alignItems: 'center' }}
      pointerEvents="box-none"
    >
      <PressableScale
        onPress={() =>
          router.push({ pathname: '/customer/track/[id]', params: { id: request.id } })
        }
        accessibilityLabel={`${t('customer.activeBooking')}: ${headline.title}. ${headline.body}`}
        accessibilityHint={t('customer.trackBooking')}
        containerStyle={{
          width: '100%',
          maxWidth: 560,
          paddingHorizontal: 12,
        }}
        className="min-h-[64px] flex-row items-center gap-3 px-3 py-2.5"
        style={{
          borderRadius: radii.lg,
          backgroundColor: glass.bar,
          borderWidth: 1,
          borderColor: colors.secondary,
          boxShadow: shadows.raised,
        }}
      >
        <ServiceIcon serviceTypeId={request.serviceTypeId} size={40} />
        <View className="flex-1">
          <Text variant="bodyStrong" numberOfLines={1} accessibilityLiveRegion="polite">
            {headline.title}
          </Text>
          <Text variant="caption" color="textSecondary" numberOfLines={1}>
            {headline.body}
          </Text>
        </View>
        <View className="flex-row items-center gap-0.5 rounded-full bg-primarySoft py-1.5 pl-3 pr-2">
          <Text variant="label" color="primaryText">
            {t('customer.trackBooking')}
          </Text>
          <Icon name="chevronRight" size={16} color="primaryText" />
        </View>
      </PressableScale>
    </Animated.View>
  );
}
