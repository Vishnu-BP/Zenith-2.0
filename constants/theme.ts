/**
 * ZENITH - Personal Life OS
 * Complete Theme System
 */

import { Platform } from 'react-native';

// =============================================================================
// ZENITH BRAND COLORS
// =============================================================================

export const ZenithColors = {
  // Primary Brand Colors
  primary: {
    purple: '#6B46C1',      // Deep Purple - Main brand
    purpleLight: '#8B5CF6', // Light Purple
    purpleDark: '#553C9A',  // Dark Purple
    gold: '#F6AD55',        // Gold - Accent
    goldLight: '#FBD38D',   // Light Gold
    goldDark: '#DD6B20',    // Dark Gold/Orange
  },

  // Module-Specific Colors
  modules: {
    mind: {
      primary: '#8B5CF6',
      secondary: '#6B46C1',
      gradient: ['#8B5CF6', '#6B46C1'],
      light: '#EDE9FE',
    },
    documents: {
      primary: '#3B82F6',
      secondary: '#1D4ED8',
      gradient: ['#3B82F6', '#1D4ED8'],
      light: '#DBEAFE',
    },
    finance: {
      primary: '#10B981',
      secondary: '#059669',
      gradient: ['#10B981', '#059669'],
      light: '#D1FAE5',
    },
    goals: {
      primary: '#F59E0B',
      secondary: '#D97706',
      gradient: ['#F59E0B', '#D97706'],
      light: '#FEF3C7',
    },
    activity: {
      primary: '#EC4899',
      secondary: '#DB2777',
      gradient: ['#EC4899', '#DB2777'],
      light: '#FCE7F3',
    },
    health: {
      primary: '#EF4444',
      secondary: '#DC2626',
      gradient: ['#EF4444', '#DC2626'],
      light: '#FEE2E2',
    },
    relationships: {
      primary: '#EC4899',
      secondary: '#DB2777',
      gradient: ['#EC4899', '#DB2777'],
      light: '#FCE7F3',
    },
    learning: {
      primary: '#8B5CF6',
      secondary: '#7C3AED',
      gradient: ['#8B5CF6', '#7C3AED'],
      light: '#EDE9FE',
    },
  },

  // Semantic Colors
  semantic: {
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    error: '#EF4444',
    errorLight: '#FEE2E2',
    info: '#3B82F6',
    infoLight: '#DBEAFE',
  },

  // Neutral Grays
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
};

// =============================================================================
// THEME COLORS (Light & Dark)
// =============================================================================

export const Colors = {
  light: {
    // Core
    background: '#F8FAFC',
    surface: '#FFFFFF',
    card: '#FFFFFF',

    // Text
    text: '#0F172A',
    textSecondary: '#64748B',
    textTertiary: '#94A3B8',

    // Borders & Dividers
    border: '#E2E8F0',
    divider: '#F1F5F9',

    // Interactive
    tint: ZenithColors.primary.purple,
    tintLight: ZenithColors.primary.purpleLight,
    accent: ZenithColors.primary.gold,

    // Tab Bar
    tabBar: '#FFFFFF',
    tabBarBorder: '#E5E7EB',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: ZenithColors.primary.purple,

    // Icons
    icon: '#64748B',
    iconBg: '#F1F5F9',

    // Status
    success: ZenithColors.semantic.success,
    warning: ZenithColors.semantic.warning,
    error: ZenithColors.semantic.error,
    info: ZenithColors.semantic.info,

    // Legacy compatibility
    subtext: '#64748B',
  },

  dark: {
    // Core
    background: '#0F0F1A',
    surface: '#1A1A2E',
    card: '#16213E',

    // Text
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textTertiary: '#64748B',

    // Borders & Dividers
    border: '#2D2D44',
    divider: '#1E1E32',

    // Interactive
    tint: ZenithColors.primary.purpleLight,
    tintLight: ZenithColors.primary.purple,
    accent: ZenithColors.primary.gold,

    // Tab Bar
    tabBar: '#1A1A2E',
    tabBarBorder: '#2D2D44',
    tabIconDefault: '#64748B',
    tabIconSelected: ZenithColors.primary.purpleLight,

    // Icons
    icon: '#94A3B8',
    iconBg: '#2D2D44',

    // Status
    success: ZenithColors.semantic.success,
    warning: ZenithColors.semantic.warning,
    error: ZenithColors.semantic.error,
    info: ZenithColors.semantic.info,

    // Legacy compatibility
    subtext: '#94A3B8',
  },
};

// =============================================================================
// GRADIENTS
// =============================================================================

export const Gradients = {
  primary: ['#6B46C1', '#8B5CF6'],
  primaryReverse: ['#8B5CF6', '#6B46C1'],
  gold: ['#F6AD55', '#DD6B20'],
  hero: ['#6B46C1', '#F6AD55'],  // Purple to Gold (brand gradient)
  dark: ['#0F172A', '#1E293B'],
  darkPurple: ['#1A1A2E', '#2D1B4E'],

  // Module gradients
  mind: ['#8B5CF6', '#6B46C1'],
  documents: ['#3B82F6', '#1D4ED8'],
  finance: ['#10B981', '#059669'],
  goals: ['#F59E0B', '#D97706'],
  activity: ['#EC4899', '#DB2777'],
  health: ['#EF4444', '#DC2626'],
  relationships: ['#EC4899', '#DB2777'],
  learning: ['#8B5CF6', '#7C3AED'],
};

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export const Typography = {
  // Headings
  h1: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.3 },
  h3: { fontSize: 24, fontWeight: '700' as const },
  h4: { fontSize: 20, fontWeight: '700' as const },
  h5: { fontSize: 18, fontWeight: '600' as const },
  h6: { fontSize: 16, fontWeight: '600' as const },

  // Body
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyMedium: { fontSize: 16, fontWeight: '500' as const, lineHeight: 24 },
  bodySm: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  bodySmMedium: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },

  // Labels
  label: { fontSize: 14, fontWeight: '600' as const, letterSpacing: 0.5 },
  labelSm: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.5 },
  caption: { fontSize: 12, fontWeight: '500' as const },
  captionSm: { fontSize: 11, fontWeight: '500' as const },

  // Special
  stat: { fontSize: 28, fontWeight: '800' as const },
  statLg: { fontSize: 36, fontWeight: '800' as const },
  statLabel: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 1, textTransform: 'uppercase' as const },
};

// =============================================================================
// SPACING
// =============================================================================

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// =============================================================================
// BORDER RADIUS
// =============================================================================

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

// =============================================================================
// SHADOWS
// =============================================================================

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  colored: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  }),
};

// =============================================================================
// FONTS
// =============================================================================

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// =============================================================================
// MODULE DEFINITIONS (for Modules Grid)
// =============================================================================

export const ModuleConfig = {
  mind: {
    id: 'mind',
    title: 'Mind',
    description: 'Mood, Journal, Recovery',
    icon: 'Brain',
    colors: ZenithColors.modules.mind,
    route: '/(modules)/mind',
  },
  documents: {
    id: 'documents',
    title: 'Documents',
    description: 'Store & organize files',
    icon: 'FileText',
    colors: ZenithColors.modules.documents,
    route: '/(modules)/documents',
  },
  finance: {
    id: 'finance',
    title: 'Finance',
    description: 'Track spending & savings',
    icon: 'Wallet',
    colors: ZenithColors.modules.finance,
    route: '/(modules)/finance',
  },
  goals: {
    id: 'goals',
    title: 'Goals',
    description: 'Set & achieve goals',
    icon: 'Target',
    colors: ZenithColors.modules.goals,
    route: '/(modules)/goals',
  },
  activity: {
    id: 'activity',
    title: 'Activity',
    description: 'Tasks & notes',
    icon: 'CheckSquare',
    colors: ZenithColors.modules.activity,
    route: '/(modules)/activity',
  },
  health: {
    id: 'health',
    title: 'Health',
    description: 'Physical & mental wellness',
    icon: 'Heart',
    colors: ZenithColors.modules.health,
    route: '/(modules)/health',
  },
  relationships: {
    id: 'relationships',
    title: 'Relationships',
    description: 'Contacts & connections',
    icon: 'Users',
    colors: ZenithColors.modules.relationships,
    route: '/(modules)/relationships',
  },
  learning: {
    id: 'learning',
    title: 'Learning',
    description: 'Books, courses & skills',
    icon: 'BookOpen',
    colors: ZenithColors.modules.learning,
    route: '/(modules)/learning',
  },
};
