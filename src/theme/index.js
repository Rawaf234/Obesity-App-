// Aura Theme — soft pastel, airy, playful-but-mature, ocean blue accent

export const colors = {
  light: {
    // Backgrounds — soft cream + warm off-white
    bg: '#F7F4ED',
    bgElevated: '#FFFFFF',
    bgWarm: '#F2EFE6',
    surface: '#FFFFFF',
    surfaceTinted: '#EDF3F7',
    glass: 'rgba(255, 255, 255, 0.7)',

    // Borders — very soft
    border: 'rgba(60, 70, 90, 0.08)',
    borderStrong: 'rgba(60, 70, 90, 0.15)',

    // Text — ink, not pure black
    text: '#1F2937',
    textSecondary: '#5C6B7C',
    textTertiary: '#94A3B5',

    // Brand — ocean blue family
    primary: '#3D8DB8',          // ocean blue
    primaryDeep: '#2A6B8F',
    primaryDim: '#E0EDF4',
    primaryDimmer: '#F0F6FA',

    // Pastel accents
    accent: '#E8B380',           // warm sand
    accentDim: '#FAEDDC',
    sage: '#9DBFA0',
    sageDim: '#E8F1E9',
    blush: '#E8A5A0',
    blushDim: '#FAE3E0',
    lavender: '#A8A3C7',
    lavenderDim: '#EAE7F3',
    butter: '#F0D78C',
    butterDim: '#FBF4DD',

    // Semantic
    success: '#6FA876',
    successDim: '#E2EEE3',
    warning: '#D89B5C',
    warningDim: '#F8E8D2',
    danger: '#C97565',
    dangerDim: '#F5DDD7',

    // Activity rings
    moveRing: '#3D8DB8',         // ocean blue
    energyRing: '#E8B380',        // warm sand
    mindRing: '#9DBFA0',          // sage
  },
  dark: {
    // Same palette, dimmed for night use
    bg: '#1A1F2A',
    bgElevated: '#222936',
    bgWarm: '#1F2530',
    surface: '#252D3B',
    surfaceTinted: '#1F2935',
    glass: 'rgba(255, 255, 255, 0.05)',

    border: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.15)',

    text: '#F0EDE5',
    textSecondary: 'rgba(240, 237, 229, 0.7)',
    textTertiary: 'rgba(240, 237, 229, 0.45)',

    primary: '#7AB8DB',
    primaryDeep: '#5A98BC',
    primaryDim: 'rgba(122, 184, 219, 0.15)',
    primaryDimmer: 'rgba(122, 184, 219, 0.08)',

    accent: '#F0C99A',
    accentDim: 'rgba(240, 201, 154, 0.15)',
    sage: '#B5D4B8',
    sageDim: 'rgba(181, 212, 184, 0.15)',
    blush: '#F0BAB5',
    blushDim: 'rgba(240, 186, 181, 0.15)',
    lavender: '#C4BFE0',
    lavenderDim: 'rgba(196, 191, 224, 0.15)',
    butter: '#F5E1A5',
    butterDim: 'rgba(245, 225, 165, 0.15)',

    success: '#8BC290',
    successDim: 'rgba(139, 194, 144, 0.15)',
    warning: '#E8B576',
    warningDim: 'rgba(232, 181, 118, 0.15)',
    danger: '#E08F7E',
    dangerDim: 'rgba(224, 143, 126, 0.15)',

    moveRing: '#7AB8DB',
    energyRing: '#F0C99A',
    mindRing: '#B5D4B8',
  },
};

export const typography = {
  // System fonts by default — swap to custom by adding expo-font setup
  display: undefined,        // uses system font with weight overrides
  displayLight: undefined,
  body: undefined,
  bodyMedium: undefined,
  mono: undefined,

  sizes: {
    hero: 56,
    display: 40,
    title: 28,
    h1: 22,
    h2: 18,
    body: 15,
    small: 13,
    micro: 11,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
};

export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
};
