export const COLORS = {
  // Slate Dark Base
  bgDeep: '#090D16',
  bgPrimary: '#0F172A',
  bgElevated: '#162032',
  
  // Surfaces & Cards
  surface: '#1E293B',
  surfaceHover: '#27354A',
  surfaceBorder: 'rgba(51, 65, 85, 0.55)',
  surfaceGlass: 'rgba(30, 41, 59, 0.65)',
  
  // Glowing Amber / Warm Gold Accents
  amberGlow: '#F5A623',
  amberDeep: '#FF5A00',
  gold400: '#FBBF24',
  gold500: '#F59E0B',
  gold600: '#D97706',
  gold700: '#B45309',
  
  // Typography
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  
  // Inactive Waveform / Slate Lines
  inactiveBar: '#334155',
  activeBar: '#F5A623',
  
  // Accents
  islamicGreen: '#10B981',
  softRed: '#EF4444',
};

export const GRADIENTS = {
  background: ['#0F172A', '#0B111E', '#090D16'] as const,
  playerBackground: ['#111827', '#0F172A', '#090D16'] as const,
  amberButton: ['#F5A623', '#FF5A00'] as const,
  amberGlowSoft: ['rgba(245, 166, 35, 0.35)', 'rgba(255, 90, 0, 0)'] as const,
  cardSurface: ['rgba(30, 41, 59, 0.7)', 'rgba(15, 23, 42, 0.7)'] as const,
  nightDune: ['#0F172A', '#1E293B', '#334155'] as const,
};

export const SHADOWS = {
  neumorphicButton: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  amberGlowButton: {
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 16,
    elevation: 12,
  },
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  artworkCenterpiece: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 16,
  }
};
