import { MotiView } from 'moti';
import { View } from 'react-native';
import { Icon } from '@/components/ui';
import { transition } from '@/theme/motion';

const SIZE = 168;

/** Rings spreading out from a wrench, while a shop is being found. */
export function SearchingPulse() {
  return (
    <View aria-hidden className="items-center justify-center" style={{ width: SIZE, height: SIZE }}>
      {[0, 1, 2].map((ring) => (
        <MotiView
          key={ring}
          from={{ scale: 0.4, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={transition({
            type: 'timing',
            duration: 2400,
            delay: ring * 800,
            loop: true,
            repeatReverse: false,
          })}
          className="absolute rounded-full bg-secondary"
          style={{ width: SIZE, height: SIZE }}
        />
      ))}
      <View className="h-20 w-20 items-center justify-center rounded-full border-4 border-surface bg-secondary">
        <Icon name="wrench" size={34} color="onSecondary" />
      </View>
    </View>
  );
}
