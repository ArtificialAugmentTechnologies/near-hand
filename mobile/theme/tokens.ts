/**
 * Design tokens: the only place raw colours, sizes and fonts are defined.
 *
 * Palette colours are the brand values. Several of them (gold, teal, green…) are too light to read
 * as text, so each also has a `…Soft` background and a `…Text` colour that pass WCAG AA.
 * `__tests__/contrast.test.ts` enforces every pair.
 */
/**
 * Two moods: "pastel day" (lavender, soft pastel tiles) and "night glass" (deep indigo, frosted
 * cards, soft glows). The phone's light or dark setting picks one.
 */
const light = {
  primary: '#5B4CF5',
  onPrimary: '#FFFFFF',
  primarySoft: '#ECE9FF',
  primaryText: '#4A3BE0',
  secondary: '#0FB5A6',
  onSecondary: '#0F1222',
  secondarySoft: '#E2F7F5',
  secondaryText: '#0B6B62',
  accent: '#F5A524',
  onAccent: '#0F1222',
  accentSoft: '#FEF4DF',
  accentText: '#8A5200',
  background: '#F5F3FF',
  surface: '#FFFFFF',
  surfaceAlt: '#EDEAFE',
  /** The raised, selected part of a control that sits on `surfaceAlt`. */
  surfaceRaised: '#FFFFFF',
  textPrimary: '#15123A',
  textSecondary: '#5C5880',
  border: '#E6E2FA',
  borderStrong: '#8784A6',
  success: '#16A34A',
  successSoft: '#E7F6EC',
  successText: '#166534',
  warning: '#D97706',
  warningSoft: '#FEF3E2',
  warningText: '#92400E',
  error: '#E11D48',
  onError: '#FFFFFF',
  errorSoft: '#FDE8ED',
  errorText: '#BE123C',
  info: '#2563EB',
  infoSoft: '#E8EFFE',
  infoText: '#1D4ED8',
};

export type ColorToken = keyof typeof light;
export type Palette = Record<ColorToken, string>;

const dark: Palette = {
  primary: '#8B7FFF',
  onPrimary: '#0C0A24',
  primarySoft: '#2A2463',
  primaryText: '#B6AEFF',
  secondary: '#2DD4BF',
  onSecondary: '#0C0A24',
  secondarySoft: '#10303A',
  secondaryText: '#2DD4BF',
  accent: '#FBBF24',
  onAccent: '#0C0A24',
  accentSoft: '#332A1A',
  accentText: '#FBBF24',
  background: '#130B3A',
  surface: '#1E1550',
  surfaceAlt: '#2A1F63',
  surfaceRaised: '#43378A',
  textPrimary: '#F7F4FF',
  textSecondary: '#B4AEDB',
  border: '#382D74',
  borderStrong: '#7470A8',
  success: '#22C55E',
  successSoft: '#123028',
  successText: '#4ADE80',
  warning: '#F59E0B',
  warningSoft: '#33261A',
  warningText: '#FBBF24',
  error: '#FB7185',
  onError: '#0C0A24',
  errorSoft: '#3A1A36',
  errorText: '#FDA4AF',
  info: '#60A5FA',
  infoSoft: '#1A2A52',
  infoText: '#93C5FD',
};

export const palettes = { light, dark } satisfies Record<string, Palette>;
export type Scheme = keyof typeof palettes;

type Gradient = readonly [string, string, ...string[]];

/** Brand gradients, for decoration only: white text on the violet end fails AA. */
export const decorGradients: Record<Scheme, Gradient> = {
  light: ['#5B4CF5', '#8B5CF6', '#EC4899'],
  dark: ['#6D5EFF', '#A78BFA', '#F472B6'],
};

/**
 * Indigo through violet to magenta: the hero and main buttons. Every stop is deep enough for
 * `onGradient` text, which the contrast test checks.
 */
export const textGradients: Record<Scheme, Gradient> = {
  light: ['#4F3BEF', '#7C3AED', '#BE1FBF'],
  dark: ['#4434D4', '#6D28D9', '#A21CAF'],
};

/**
 * Colours for the drawn illustrations (`components/art`). Pairs are a lit top and a shaded bottom,
 * which gives the scenes their soft 3D look. Same in both themes: the art sits on its own tiles.
 */
export const art = {
  white: '#FFFFFF',
  shadow: 'rgba(30, 20, 90, 0.18)',
  shine: 'rgba(255, 255, 255, 0.6)',
  steam: 'rgba(255, 255, 255, 0.85)',
  ink: '#1F1B3A',
  plate: ['#FFFFFF', '#DAD7F0'],
  steel: ['#FBFBFF', '#A7ACC6'],
  gold: ['#FFE08A', '#F59E0B'],
  goldDeep: '#B45309',
  laddu: ['#FFC857', '#E07B00'],
  ladduDot: '#FFF1C2',
  pink: ['#FF9CC2', '#DB2777'],
  ribbon: ['#FFE680', '#F5B700'],
  tyre: ['#555A72', '#1E2132'],
  tread: '#363A52',
  rim: ['#F1F3FA', '#9AA1BC'],
  patch: ['#FF9A6B', '#E8541E'],
  mint: ['#6EE7B7', '#0E9F75'],
  violet: ['#B3A6FF', '#5B4CF5'],
  sky: ['#8CCBFF', '#2563EB'],
  coral: ['#FFA08F', '#E8453C'],
  skin: ['#FFD3A8', '#E39B62'],
  skinDeep: ['#D69A6A', '#9A6038'],
  hair: '#2A2140',
  leaf: ['#86EFAC', '#16A34A'],
  paper: ['#FFFFFF', '#E8E6F7'],
  line: '#C9C5E6',
  check: '#16A34A',
} as const;

/**
 * Offer banners. Each is deep enough for `onGradient` text, which the contrast test checks; the
 * picture sits on the light side.
 */
export const bannerGradients = {
  violet: ['#4F3BEF', '#8B2FD9'],
  coral: ['#D02F3A', '#A3175A'],
  teal: ['#0F766E', '#155E75'],
  blue: ['#1D4ED8', '#5B21B6'],
} as const satisfies Record<string, Gradient>;
export type BannerTone = keyof typeof bannerGradients;

/** Glows drifting through the hero gradient: a warm one and a cool one. */
export const heroGlows = { warm: '#FB923C', cool: '#22D3EE' } as const;

/** A soft glow of colour behind a screen. Position and size are fractions of the screen. */
export interface Orb {
  color: string;
  opacity: number;
  x: number;
  y: number;
  r: number;
}

/** The ambient backdrop behind every screen: a gentle gradient, glows of colour, and in the dark, stars. */
export const backdrops: Record<
  Scheme,
  { base: readonly [string, string]; orbs: Orb[]; stars: number }
> = {
  light: {
    base: ['#ECE6FF', '#FCEAF4'],
    orbs: [
      { color: '#A78BFA', opacity: 0.75, x: 1.05, y: 0.08, r: 0.95 },
      { color: '#F9A8D4', opacity: 0.7, x: -0.1, y: 0.42, r: 0.8 },
      { color: '#FDBA74', opacity: 0.55, x: 0.15, y: 0.95, r: 0.7 },
      { color: '#7DD3FC', opacity: 0.6, x: 1, y: 0.78, r: 0.75 },
    ],
    stars: 0,
  },
  dark: {
    base: ['#2A0F63', '#080B2A'],
    orbs: [
      { color: '#8B5CF6', opacity: 0.8, x: 1.05, y: 0.05, r: 1 },
      { color: '#EC4899', opacity: 0.5, x: -0.15, y: 0.4, r: 0.75 },
      { color: '#22D3EE', opacity: 0.4, x: 1.05, y: 0.85, r: 0.8 },
      { color: '#6366F1', opacity: 0.55, x: 0, y: 1, r: 0.7 },
    ],
    stars: 28,
  },
};
/**
 * Cards. In the dark they are frosted glass: a translucent fill, a thin light edge and a sheen
 * across the top. No real blur, which is slow on low-cost phones.
 */
export const glass: Record<
  Scheme,
  {
    fill: string;
    edge: string;
    sheen: readonly [string, string];
    highlight: string;
    /** Bars that float over scrolling content: opaque, so what passes under stays out of the way. */
    bar: string;
  }
> = {
  light: {
    fill: 'rgba(255, 255, 255, 0.55)',
    edge: 'rgba(255, 255, 255, 0.95)',
    sheen: ['rgba(255, 255, 255, 0.55)', 'rgba(255, 255, 255, 0)'],
    highlight: 'rgba(255, 255, 255, 0.3)',
    bar: '#FFFFFF',
  },
  dark: {
    fill: 'rgba(255, 255, 255, 0.07)',
    edge: 'rgba(255, 255, 255, 0.18)',
    sheen: ['rgba(255, 255, 255, 0.13)', 'rgba(255, 255, 255, 0)'],
    highlight: 'rgba(255, 255, 255, 0.2)',
    bar: '#1B1446',
  },
};

export const TONES = ['lilac', 'peach', 'mint', 'sky', 'butter', 'rose'] as const;
export type Tone = (typeof TONES)[number];

/**
 * Pastel tiles (`bg`, with `ink` text) and the glossy "clay" orb that carries a tile's icon
 * (`orb` gradient, `glow` shadow colour, white icon). `__tests__/contrast.test.ts` checks `ink`.
 */
export const tones: Record<
  Scheme,
  Record<Tone, { bg: string; ink: string; orb: readonly [string, string]; glow: string }>
> = {
  light: {
    lilac: {
      bg: '#ECE7FF',
      ink: '#4630C4',
      orb: ['#A594FF', '#5B4CF5'],
      glow: 'rgba(91, 76, 245, 0.35)',
    },
    peach: {
      bg: '#FFE8DC',
      ink: '#9A3412',
      orb: ['#FFAE80', '#F0592A'],
      glow: 'rgba(240, 89, 42, 0.32)',
    },
    mint: {
      bg: '#DCF7EC',
      ink: '#065F46',
      orb: ['#5EE0B0', '#0E9F75'],
      glow: 'rgba(14, 159, 117, 0.32)',
    },
    sky: {
      bg: '#DEEEFF',
      ink: '#1E40AF',
      orb: ['#7CC0FF', '#2563EB'],
      glow: 'rgba(37, 99, 235, 0.32)',
    },
    butter: {
      bg: '#FFF3CC',
      ink: '#854D0E',
      orb: ['#FFCB5C', '#D97706'],
      glow: 'rgba(245, 158, 11, 0.35)',
    },
    rose: {
      bg: '#FFE3EE',
      ink: '#9D174D',
      orb: ['#FF9CC2', '#E1306C'],
      glow: 'rgba(225, 48, 108, 0.32)',
    },
  },
  dark: {
    lilac: {
      bg: '#2B2366',
      ink: '#CFC6FF',
      orb: ['#A594FF', '#5B4CF5'],
      glow: 'rgba(124, 112, 255, 0.55)',
    },
    peach: {
      bg: '#3B2330',
      ink: '#FFC4A3',
      orb: ['#FFAE80', '#F0592A'],
      glow: 'rgba(240, 89, 42, 0.45)',
    },
    mint: {
      bg: '#123638',
      ink: '#86EFC4',
      orb: ['#5EE0B0', '#0E9F75'],
      glow: 'rgba(14, 159, 117, 0.45)',
    },
    sky: {
      bg: '#162C58',
      ink: '#A9D2FF',
      orb: ['#7CC0FF', '#2563EB'],
      glow: 'rgba(37, 99, 235, 0.5)',
    },
    butter: {
      bg: '#3A2E1A',
      ink: '#FDD978',
      orb: ['#FFCB5C', '#D97706'],
      glow: 'rgba(245, 158, 11, 0.45)',
    },
    rose: {
      bg: '#3D1B3F',
      ink: '#FFB3D1',
      orb: ['#FF9CC2', '#E1306C'],
      glow: 'rgba(225, 48, 108, 0.45)',
    },
  },
};
export const onGradient = '#FFFFFF';
/** Frosted controls placed on the brand gradient: a pale fill and rim that let it show through. */
export const onGradientGlass = {
  fill: 'rgba(255, 255, 255, 0.16)',
  edge: 'rgba(255, 255, 255, 0.28)',
};
/** Text on a white pill that sits on the brand gradient, in either theme. */
export const onGradientPill = light.primaryText;

/** Text and icons placed on a vertical's accent colour, in either theme. */
export const onVerticalAccent = '#0F1222';

/** Illustration colours for the role cards and onboarding. Carry `onVerticalAccent` icons. */
export const roleAccents = {
  worker: '#A78BFA',
  business: '#FF6B5E',
  customer: '#0FB5A6',
  partner: '#0EA5E9',
} as const;

/** 4-pt scale: key × 4 = dp. */
export const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
} as const;

export const radii = { sm: 14, md: 18, lg: 24, xl: 32, full: 999 } as const;

export const MIN_TOUCH = 48;

/**
 * Screen widths where layouts change, and the widest content gets. Phones are designed first;
 * tablets and the web get more columns, never wider cards.
 */
export const layout = {
  tablet: 768,
  desktop: 1024,
  maxContent: 1120,
  gutter: spacing[4],
} as const;

/** Animation lengths in ms. Everything sits in 150–300 so the app feels quick, never sluggish. */
export const durations = { fast: 150, base: 220, slow: 300 } as const;

/** Shadows carry a little violet, so cards seem lit by the brand colour. `glow` is for the main action. */
export const shadows: Record<Scheme, { card: string; raised: string; glow: string }> = {
  light: {
    card: '0px 6px 20px rgba(76, 60, 200, 0.07)',
    raised: '0px 14px 36px rgba(76, 60, 200, 0.16)',
    glow: '0px 10px 28px rgba(91, 76, 245, 0.38)',
  },
  dark: {
    card: '0px 8px 24px rgba(3, 2, 15, 0.45)',
    raised: '0px 16px 40px rgba(3, 2, 15, 0.6)',
    glow: '0px 10px 32px rgba(124, 112, 255, 0.5)',
  },
};

export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';

export const typeScale = {
  display: { size: 32, line: 40, weight: 'extrabold', heading: true },
  h1: { size: 26, line: 34, weight: 'extrabold', heading: true },
  h2: { size: 21, line: 28, weight: 'bold', heading: true },
  h3: { size: 17, line: 24, weight: 'bold', heading: true },
  body: { size: 15, line: 22, weight: 'regular', heading: false },
  bodyStrong: { size: 15, line: 22, weight: 'semibold', heading: false },
  button: { size: 16, line: 22, weight: 'semibold', heading: false },
  label: { size: 13, line: 18, weight: 'medium', heading: false },
  price: { size: 18, line: 24, weight: 'semibold', heading: false },
  priceLarge: { size: 26, line: 34, weight: 'semibold', heading: false },
  caption: { size: 12, line: 17, weight: 'regular', heading: false },
} as const satisfies Record<
  string,
  { size: number; line: number; weight: FontWeight; heading: boolean }
>;
export type TextVariant = keyof typeof typeScale;
