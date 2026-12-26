import { VERTICALS } from '@app/shared';
import { contrastRatio } from '@/theme/contrast';
import {
  bannerGradients,
  onGradient,
  onVerticalAccent,
  palettes,
  roleAccents,
  textGradients,
  TONES,
  tones as tileTones,
  type BannerTone,
  type ColorToken,
  type Scheme,
} from '@/theme/tokens';

const AA_TEXT = 4.5;
const AA_GRAPHIC = 3;

const surfaces: ColorToken[] = ['background', 'surface', 'surfaceAlt'];
const tones = ['primary', 'secondary', 'accent', 'success', 'warning', 'error', 'info'] as const;

const textPairs: [ColorToken, ColorToken][] = [
  ...surfaces.flatMap((surface): [ColorToken, ColorToken][] => [
    ['textPrimary', surface],
    ['textSecondary', surface],
    ['primaryText', surface],
    ['errorText', surface],
    ['accentText', surface],
  ]),
  ...tones.map((tone): [ColorToken, ColorToken] => [`${tone}Text`, `${tone}Soft`]),
  ['primaryText', 'surfaceRaised'],
  ['onPrimary', 'primary'],
  ['onSecondary', 'secondary'],
  ['onAccent', 'accent'],
  ['onError', 'error'],
];

describe.each(Object.keys(palettes) as Scheme[])('%s theme', (scheme) => {
  const palette = palettes[scheme];

  it.each(textPairs)('%s is readable on %s', (text, background) => {
    expect(contrastRatio(palette[text], palette[background])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('shows input outlines clearly', () => {
    expect(contrastRatio(palette.borderStrong, palette.surface)).toBeGreaterThanOrEqual(AA_GRAPHIC);
  });

  it('keeps text readable across the whole gradient', () => {
    for (const stop of textGradients[scheme]) {
      expect(contrastRatio(onGradient, stop)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it.each(Object.keys(bannerGradients) as BannerTone[])(
    'keeps text readable across the %s banner',
    (tone) => {
      for (const stop of bannerGradients[tone]) {
        expect(contrastRatio(onGradient, stop)).toBeGreaterThanOrEqual(AA_TEXT);
      }
    },
  );

  it.each(TONES)('keeps text readable on the %s tile', (tone) => {
    const { bg, ink, orb } = tileTones[scheme][tone];
    expect(contrastRatio(ink, bg)).toBeGreaterThanOrEqual(AA_TEXT);
    // The orb's white icon sits mostly on its deeper end.
    expect(contrastRatio(onGradient, orb[1])).toBeGreaterThanOrEqual(AA_GRAPHIC);
  });
});

it.each([
  ...VERTICALS.map((vertical) => [vertical.id, vertical.accent] as const),
  ...Object.entries(roleAccents),
])('icons are visible on the %s accent', (_id, accent) => {
  expect(contrastRatio(onVerticalAccent, accent)).toBeGreaterThanOrEqual(AA_TEXT);
});
