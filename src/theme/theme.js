/**
 * Student-Friendly Modern Theme
 * Colourful, high-contrast, accessible design tokens and reusable styles
 * compatible with React Native / Expo and JS-based styling.
 */

import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const layout = {
  screenWidth: SCREEN_WIDTH,
  isSmallDevice: SCREEN_WIDTH < 360,
  isTablet: SCREEN_WIDTH >= 768,
  maxContentWidth: 640,
  centeredContent: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
};

export const colors = {
  // Brand & Core Palette
  primary: '#5B5FEF',       // Vibrant Indigo
  primaryLight: '#EEF0FF',  // Soft Indigo Tint
  primaryDark: '#4346C8',   // Deep Indigo

  secondary: '#FF6B6B',     // Energetic Coral
  secondaryLight: '#FFF0F0',
  secondaryDark: '#E04848',

  accent: '#FFB800',        // Sunny Amber (streaks, stars, rewards)
  accentLight: '#FFF8E1',

  mint: '#10B981',          // Fresh Mint (completed, progress)
  mintLight: '#ECFDF5',

  sky: '#0EA5E9',           // Bright Sky Blue
  skyLight: '#E0F2FE',

  lavender: '#A855F7',      // Playful Lavender
  lavenderLight: '#F3E8FF',

  // Student Subject / Category Accents
  subjects: {
    math: { main: '#5B5FEF', bg: '#EEF0FF' },
    science: { main: '#10B981', bg: '#ECFDF5' },
    literature: { main: '#FF6B6B', bg: '#FFF0F0' },
    history: { main: '#F59E0B', bg: '#FEF3C7' },
    arts: { main: '#A855F7', bg: '#F3E8FF' },
    tech: { main: '#0EA5E9', bg: '#E0F2FE' },
  },

  // Neutrals & Surfaces
  background: '#F7F8FC',    // Soft cool off-white
  surface: '#FFFFFF',       // Crisp card surface
  surfaceAlt: '#F1F4F9',    // Subtle recessed surface
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  // Text Hierarchy
  textPrimary: '#1E293B',   // Deep Slate
  textSecondary: '#475569', // Muted Slate
  textMuted: '#94A3B8',     // Placeholder / Hint
  textInverse: '#FFFFFF',

  // Semantic Status
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',
};

export const fonts = {
  family: {
    regular: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
    medium: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
    bold: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
    mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
  },
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    hero: 34,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.45,
    relaxed: 1.65,
  },
  presets: {
    hero: {
      fontSize: 34,
      fontWeight: '800',
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },
    h1: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.textPrimary,
      letterSpacing: -0.3,
    },
    h2: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    h3: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.textSecondary,
    },
    body: {
      fontSize: 15,
      fontWeight: '400',
      color: colors.textPrimary,
      lineHeight: 22,
    },
    caption: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.textMuted,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      letterSpacing: 0.3,
    },
  },
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 14,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },
  primaryGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const buttons = {
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    gap: spacing.xs,
  },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    ...shadows.primaryGlow,
  },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.secondary,
  },
  accent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
  },
  outline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  ghost: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    backgroundColor: colors.primaryLight,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  sizes: {
    sm: {
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.md,
      borderRadius: radii.sm,
    },
    md: {
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.lg,
      borderRadius: radii.md,
    },
    lg: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      borderRadius: radii.lg,
    },
  },
  text: {
    primary: {
      color: colors.textInverse,
      fontSize: fonts.size.md,
      fontWeight: fonts.weight.bold,
    },
    outline: {
      color: colors.primary,
      fontSize: fonts.size.md,
      fontWeight: fonts.weight.bold,
    },
    ghost: {
      color: colors.primary,
      fontSize: fonts.size.sm,
      fontWeight: fonts.weight.semibold,
    },
    dark: {
      color: colors.textPrimary,
      fontSize: fonts.size.md,
      fontWeight: fonts.weight.bold,
    },
  },
};

export const cards = {
  base: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    ...shadows.sm,
  },
  elevated: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  outlined: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  tintedPrimary: {
    backgroundColor: colors.primaryLight,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#D6DAFF',
  },
  tintedMint: {
    backgroundColor: colors.mintLight,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  tintedAmber: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  tintedCoral: {
    backgroundColor: colors.secondaryLight,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
};

export const commonStyles = {
  // Layout Containers
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenPadded: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Form Inputs
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    fontSize: fonts.size.md,
    color: colors.textPrimary,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  inputLabel: {
    ...fonts.presets.label,
    marginBottom: spacing.xxs + 2,
  },

  // Chips & Badges
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignSelf: 'flex-start',
  },
  chipText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.semibold,
    color: colors.primary,
  },

  // Dividers & Avatars
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSm: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLg: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
};

const theme = {
  colors,
  fonts,
  layout,
  spacing,
  radii,
  shadows,
  buttons,
  cards,
  commonStyles,
};

export default theme;
