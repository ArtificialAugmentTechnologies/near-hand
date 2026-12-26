import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { PressableScale, Text } from '@/components/ui';
import {
  bannerGradients,
  onGradient,
  onGradientGlass,
  onGradientPill,
  radii,
  spacing,
  type BannerTone,
} from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { SceneArt, type Scene } from './SceneArt';

export interface Banner {
  id: string;
  title: string;
  body: string;
  cta: string;
  scene: Scene;
  tone: BannerTone;
  onPress: () => void;
}

const HEIGHT = 164;
const GAP = spacing[3];
const onBanner = { color: onGradient };

/** Swipeable offer banners at the top of a home screen, each with its own picture and action. */
export function PromoCarousel({ banners }: { banners: Banner[] }) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width, 520) - spacing[4] * 2;
  const [active, setActive] = useState(0);

  return (
    <View className="gap-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: spacing[4], gap: GAP }}
        onScroll={({ nativeEvent }) =>
          setActive(Math.round(nativeEvent.contentOffset.x / (cardWidth + GAP)))
        }
        scrollEventThrottle={64}
      >
        {banners.map((banner) => (
          <BannerCard key={banner.id} banner={banner} width={cardWidth} />
        ))}
      </ScrollView>
      {banners.length > 1 && (
        <View className="flex-row justify-center gap-1.5" aria-hidden>
          {banners.map(({ id }, index) => (
            <View
              key={id}
              className={`h-1.5 rounded-full ${index === active ? 'w-5 bg-primary' : 'w-1.5 bg-borderStrong'}`}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function BannerCard({ banner, width }: { banner: Banner; width: number }) {
  const { shadows } = useTheme();
  const { title, body, cta, scene, tone, onPress } = banner;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${title}. ${body}. ${cta}`}
      containerStyle={{ width, borderRadius: radii.xl, boxShadow: shadows.raised }}
      className="flex-row overflow-hidden rounded-xl"
      style={{ height: HEIGHT }}
    >
      <LinearGradient
        colors={bannerGradients[tone]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Soft rings of light behind the picture. */}
      <View aria-hidden style={[styles.ring, { width: 220, height: 220, right: -70, top: -40 }]} />
      <View aria-hidden style={[styles.ring, { width: 150, height: 150, right: -20, top: 10 }]} />

      <View className="flex-1 justify-between py-4 pl-5 pr-1">
        <View className="gap-1">
          <Text variant="h3" numberOfLines={2} style={onBanner}>
            {title}
          </Text>
          <Text variant="label" numberOfLines={2} style={[onBanner, { opacity: 0.92 }]}>
            {body}
          </Text>
        </View>
        <View className="self-start rounded-full px-4 py-2" style={{ backgroundColor: onGradient }}>
          <Text variant="bodyStrong" style={{ color: onGradientPill }}>
            {cta}
          </Text>
        </View>
      </View>
      <View className="items-center justify-center pr-2" style={{ width: 132 }}>
        <SceneArt scene={scene} size={124} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: onGradientGlass.fill,
  },
});
