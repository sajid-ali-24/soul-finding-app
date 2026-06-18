export const Colors = {
  light: {
    background: '#fdfbfb',
    foreground: '#4a3f3d',
    card: '#ffffff',
    cardForeground: '#4a3f3d',
    primary: '#c97868',
    primaryForeground: '#ffffff',
    secondary: '#7a9e7e',
    secondaryForeground: '#ffffff',
    muted: '#f7ebe8',
    mutedForeground: '#8c4838',
    accent: '#e8b8ae',
    accentForeground: '#2b2524',
    border: '#e8b8ae',
    destructive: '#ef4444',
    tabActive: '#f7ebe8',
    tabInactive: '#8c4838',
    input: '#f7ebe8',
    placeholder: '#a08a85',
  },
  dark: {
    background: '#1c1917',
    foreground: '#f7ebe8',
    card: '#2b2524',
    cardForeground: '#f7ebe8',
    primary: '#c97868',
    primaryForeground: '#ffffff',
    secondary: '#7a9e7e',
    secondaryForeground: '#ffffff',
    muted: '#382e2c',
    mutedForeground: '#e8b8ae',
    accent: '#8c4838',
    accentForeground: '#ffffff',
    border: '#382e2c',
    destructive: '#ef4444',
    tabActive: '#382e2c',
    tabInactive: '#e8b8ae',
    input: '#382e2c',
    placeholder: '#a08a85',
  },
} as const;

export type ColorScheme = keyof typeof Colors;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const Fonts = {
  heading: 'PlayfairDisplay_700Bold',
  headingRegular: 'PlayfairDisplay_400Regular',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

export const STORY_BACKGROUNDS = [
  '#c97868',
  '#7a9e7e',
  '#8c4838',
  '#4a3f3d',
  '#e8b8ae',
  '#3d6b42',
] as const;
