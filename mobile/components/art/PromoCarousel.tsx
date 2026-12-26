import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Photo, PressableScale, Text } from '@/components/ui';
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
  /** A photo instead of the drawn scene. It fills the banner behind a dark wash for the text. */
  photo?: number;
  onPress: () => void;
}

const HEIGHT = 164;
const GAP = spacing[3];
const onBanner = { color: onGradient };

/** Narrowest a banner gets once two or more sit side by side on wider screens. */
const MIN_CARD = 340;
const MAX_PER_VIEW = 3;
/** Room above and below the cards so their shadows aren't clipped by the scroll view. */
const SHADOW_ROOM = spacing[4];

/**
 * Swipeable offer banners at the top of a home screen, each with its own picture and action.
 * Sized to the space it is given, not the window, so it fits capped-width layouts.
 */
export function PromoCarousel({
  banners,
  inset = spacing[4],
}: {
  banners: Banner[];
  /** Space before the first card and after the last, to line cards up with capped content. */
  inset?: number;
}) {
  const [width, setWidth] = useState(0);
  const inner = width - inset * 2;
  const perView = Math.min(MAX_PER_VIEW, Math.max(1, Math.floor(inner / MIN_CARD)));
  const cardWidth = (inner - GAP * (perView - 1)) / perView;
  const [active, setActive] = useState(0);
  const pages = Math.max(1, banners.length - perView + 1);

  return (
    <View className="gap-3" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + GAP}
        decelerationRate="fast"
        style={{ marginVertical: -SHADOW_ROOM }}
        contentContainerStyle={{
          paddingHorizontal: inset,
          paddingVertical: SHADOW_ROOM,
          gap: GAP,
        }}
        onScroll={({ nativeEvent }) =>
          setActive(Math.round(nativeEvent.contentOffset.x / (cardWidth + GAP)))
        }
        scrollEventThrottle={64}
      >
        {width > 0 &&
          banners.map((banner) => (
            <BannerCard key={banner.id} banner={banner} width={cardWidth} />
          ))}
      </ScrollView>
      {pages > 1 && (
        <View className="flex-row justify-center gap-1.5" aria-hidden>
          {banners.slice(0, pages).map(({ id }, index) => (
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
  const { title, body, cta, scene, tone, photo, onPress } = banner;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${title}. ${body}. ${cta}`}
      containerStyle={{ width, borderRadius: radii.xl, boxShadow: shadows.raised }}
      className="flex-row overflow-hidden rounded-xl"
      style={{ height: HEIGHT }}
    >
      {photo ? (
        <>
          <Photo source={photo} style={StyleSheet.absoluteFill} />
          {/* The banner's colour washes in from the text side, deep enough for white text. */}
          <LinearGradient
            colors={[bannerGradients[tone][0], `${bannerGradients[tone][1]}E6`, `${bannerGradients[tone][1]}33`]}
            locations={[0, 0.55, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </>
      ) : (
        <>
          <LinearGradient
            colors={bannerGradients[tone]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {/* Soft rings of light behind the picture. */}
          <View aria-hidden style={[styles.ring, { width: 220, height: 220, right: -70, top: -40 }]} />
          <View aria-hidden style={[styles.ring, { width: 150, height: 150, right: -20, top: 10 }]} />
        </>
      )}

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
        {!photo && <SceneArt scene={scene} size={124} />}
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
