import { distanceMetres, LOCALITIES, type LatLng } from '@app/shared';
import { MotiView } from 'moti';
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Icon, PressableScale, Text } from '@/components/ui';
import { useLocale } from '@/i18n';
import { transition } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';

export interface MapMarker {
  id: string;
  at: LatLng;
  kind: 'you' | 'shop' | 'mechanic';
  /** Read out, and shown as a tooltip for shops. */
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

interface CityMapProps {
  markers: MapMarker[];
  /** A dashed line for the mechanic's trip. */
  route?: { from: LatLng; to: LatLng };
  /** Points the view must fit. Defaults to the whole city. */
  fit?: LatLng[];
  height: number;
  /** One sentence saying what the map shows, for screen readers. */
  summary: string;
  showAreas?: boolean;
}

/** Each area joined to its two nearest neighbours: a sketch of the main roads. */
const ROADS = (() => {
  const roads = new Map<string, readonly [LatLng, LatLng]>();
  for (const area of LOCALITIES) {
    const nearest = LOCALITIES.filter((other) => other.id !== area.id)
      .sort((a, b) => distanceMetres(area.centre, a.centre) - distanceMetres(area.centre, b.centre))
      .slice(0, 2);
    for (const other of nearest) {
      roads.set([area.id, other.id].sort().join('|'), [area.centre, other.centre]);
    }
  }
  return [...roads.values()];
})();

const PADDING = 36;
/** Never zoom in closer than about 1.5 km across, so two nearby points still look apart. */
const MIN_SPAN = 0.014;

/** Fits `points` into the box, keeping north up and distances true in both directions. */
function projection(points: LatLng[], width: number, height: number) {
  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const squash = Math.cos((midLat * Math.PI) / 180);
  const spanX = Math.max(MIN_SPAN, (Math.max(...lngs) - Math.min(...lngs)) * squash);
  const spanY = Math.max(MIN_SPAN, Math.max(...lats) - Math.min(...lats));
  const scale = Math.min((width - PADDING * 2) / spanX, (height - PADDING * 2) / spanY);
  const midLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
  return ({ lat, lng }: LatLng) => ({
    x: width / 2 + (lng - midLng) * squash * scale,
    y: height / 2 - (lat - midLat) * scale,
  });
}

/**
 * A drawn sketch of Salem built from area centres: no map tiles or API key, and it works in the
 * browser preview. Real maps come with live GPS.
 */
export function CityMap({ markers, route, fit, height, summary, showAreas }: CityMapProps) {
  const { colors } = useTheme();
  const locale = useLocale();
  const [width, setWidth] = useState(0);
  const points = fit && fit.length > 0 ? fit : LOCALITIES.map(({ centre }) => centre);
  const place = width > 0 ? projection(points, width, height) : null;
  // A map with buttons on it must let screen readers reach them, so it can't be one image.
  const interactive = markers.some((marker) => marker.onPress);

  return (
    <View
      accessible={!interactive}
      accessibilityRole={interactive ? undefined : 'image'}
      accessibilityLabel={interactive ? undefined : summary}
      className="overflow-hidden rounded-lg border border-border bg-surfaceAlt"
      style={{ height }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {place && (
        <>
          <Svg width={width} height={height} style={{ position: 'absolute' }}>
            {ROADS.map(([a, b], index) => {
              const from = place(a);
              const to = place(b);
              return (
                <Line
                  key={`edge${index}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={colors.border}
                  strokeWidth={9}
                  strokeLinecap="round"
                />
              );
            })}
            {ROADS.map(([a, b], index) => {
              const from = place(a);
              const to = place(b);
              return (
                <Line
                  key={`road${index}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={colors.surface}
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              );
            })}
            {route && (
              <Line
                x1={place(route.from).x}
                y1={place(route.from).y}
                x2={place(route.to).x}
                y2={place(route.to).y}
                stroke={colors.primary}
                strokeWidth={4}
                strokeDasharray="2 8"
                strokeLinecap="round"
              />
            )}
          </Svg>

          {showAreas &&
            LOCALITIES.map(({ id, name, centre }) => {
              const { x, y } = place(centre);
              if (x < 0 || x > width || y < 0 || y > height) return null;
              return (
                <View
                  key={id}
                  aria-hidden
                  pointerEvents="none"
                  style={{ position: 'absolute', left: x - 60, top: y + 6, width: 120 }}
                >
                  <Text variant="caption" color="textSecondary" align="center" numberOfLines={1}>
                    {name[locale]}
                  </Text>
                </View>
              );
            })}

          {markers.map((marker) => (
            <Marker key={marker.id} marker={marker} point={place(marker.at)} />
          ))}
        </>
      )}
    </View>
  );
}

const SIZES = { you: 22, shop: 34, mechanic: 44 } as const;

function Marker({ marker, point }: { marker: MapMarker; point: { x: number; y: number } }) {
  const { colors } = useTheme();
  const size = SIZES[marker.kind] + (marker.selected ? 8 : 0);
  const position = { translateX: point.x - size / 2, translateY: point.y - size / 2 };

  const body =
    marker.kind === 'you' ? (
      <View
        className="h-full w-full items-center justify-center rounded-full border-4 border-surface bg-primary"
        style={{ boxShadow: `0px 0px 0px 6px ${colors.primarySoft}` }}
      />
    ) : marker.kind === 'mechanic' ? (
      <View className="h-full w-full items-center justify-center rounded-full border-4 border-surface bg-accent">
        <Icon name="bike" size={20} color="onAccent" />
      </View>
    ) : (
      <View
        className={`h-full w-full items-center justify-center rounded-full border-2 border-surface ${
          marker.selected ? 'bg-secondary' : 'bg-secondarySoft'
        }`}
      >
        <Icon
          name="shop"
          size={marker.selected ? 20 : 16}
          color={marker.selected ? 'onSecondary' : 'secondaryText'}
        />
      </View>
    );

  return (
    <MotiView
      // The mechanic glides between updates; everything else jumps straight to its place.
      animate={position}
      transition={transition(
        marker.kind === 'mechanic'
          ? { type: 'timing', duration: 1900 }
          : { type: 'timing', duration: 0 },
      )}
      style={{ position: 'absolute', left: 0, top: 0, width: size, height: size }}
    >
      {marker.onPress ? (
        <PressableScale
          onPress={marker.onPress}
          accessibilityLabel={marker.label}
          accessibilityState={{ selected: !!marker.selected }}
          hitSlop={8}
          className="h-full w-full"
        >
          {body}
        </PressableScale>
      ) : (
        body
      )}
    </MotiView>
  );
}
