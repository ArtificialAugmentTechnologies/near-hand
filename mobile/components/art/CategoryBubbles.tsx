import { ScrollView, View } from 'react-native';
import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing, type Tone } from '@/theme/tokens';
import { SceneArt, type Scene } from './SceneArt';

export interface Bubble {
  id: string;
  label: string;
  scene: Scene;
  tone: Tone;
}

const SIZE = 84;

/** Round picture buttons for choosing a category, the way food apps show cuisines. */
export function CategoryBubbles({
  bubbles,
  selected,
  onSelect,
}: {
  bubbles: Bubble[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const { tones, colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: spacing[4], gap: spacing[4] }}
    >
      {bubbles.map(({ id, label, scene, tone }) => {
        const on = id === selected;
        return (
          <PressableScale
            key={id}
            onPress={() => onSelect(id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={label}
            className="items-center gap-2"
            style={{ width: SIZE + 8 }}
          >
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: SIZE + 8,
                height: SIZE + 8,
                borderWidth: 3,
                borderColor: on ? colors.primary : 'transparent',
              }}
            >
              <View
                className="items-center justify-center overflow-hidden rounded-full"
                style={{ width: SIZE, height: SIZE, backgroundColor: tones[tone].bg }}
              >
                <SceneArt scene={scene} size={SIZE - 8} />
              </View>
            </View>
            <Text
              variant={on ? 'bodyStrong' : 'label'}
              color={on ? 'primaryText' : 'textPrimary'}
              align="center"
              numberOfLines={1}
            >
              {label}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
