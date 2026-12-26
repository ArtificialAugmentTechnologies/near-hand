import type { Config } from 'tailwindcss';
import { palettes, radii, spacing } from './theme/tokens';

const px = (scale: Record<string, number>) =>
  Object.fromEntries(Object.entries(scale).map(([key, value]) => [key, `${value}px`]));

const colors = Object.fromEntries(
  Object.keys(palettes.light).map((name) => [name, `rgb(var(--color-${name}) / <alpha-value>)`]),
);

// The default Tailwind palette and scales are replaced, not extended, so only tokens are usable.
export default {
  // ThemeProvider decides the theme; NativeWind's own media-query mode throws in development.
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- the preset ships no ES export
  presets: [require('nativewind/preset')],
  theme: {
    // `glass` and `glassEdge` are already translucent, so they take no opacity modifier.
    colors: {
      ...colors,
      glass: 'var(--glass)',
      glassEdge: 'var(--glass-edge)',
      transparent: 'transparent',
    },
    spacing: px(spacing),
    borderRadius: { none: '0px', ...px(radii) },
  },
} satisfies Config;
