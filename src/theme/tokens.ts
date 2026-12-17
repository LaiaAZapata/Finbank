/** Brand palette and semantic tokens for light and dark. Flat surfaces, one accent per element. */
export const brand = {
  blue: '#0A7CC4',
  orange: '#FF6A13',
  magenta: '#E6195C',
  teal: '#37C3C8',
  navy: '#0B2D5A',
  sky: '#4FAEF0',
  skyLight: '#86CCF8',
  gold: '#FFC83D',
} as const;

export interface Palette {
  scheme: 'light' | 'dark';
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  income: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  heroFrom: string;
  heroTo: string;
  chartIncome: string;
  chartExpense: string;
  skeleton: string;
  overlay: string;
  tabBar: string;
}

export const light: Palette = {
  scheme: 'light',
  bg: '#F3F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EAF2FA',
  border: '#DCE6F0',
  text: '#0B1F33',
  textMuted: '#4A5E73',
  textSubtle: '#7D8FA3',
  primary: brand.blue,
  onPrimary: '#FFFFFF',
  primarySoft: '#E3F1FB',
  income: '#0E8A55',
  danger: '#C8143F',
  dangerSoft: '#FDE8EE',
  success: '#0E8A55',
  successSoft: '#E2F6EC',
  warning: '#B45309',
  heroFrom: '#DCEFFC',
  heroTo: '#F3F7FB',
  chartIncome: '#0A6AAE',
  chartExpense: '#E2570B',
  skeleton: '#E1E9F2',
  overlay: 'rgba(6, 18, 33, 0.55)',
  tabBar: '#FFFFFF',
};

export const dark: Palette = {
  scheme: 'dark',
  bg: '#071422',
  surface: '#0F2133',
  surfaceAlt: '#16293D',
  border: '#1F3550',
  text: '#F2F7FC',
  textMuted: '#A9BCD0',
  textSubtle: '#7489A0',
  primary: '#2FA4F0',
  onPrimary: '#04121F',
  primarySoft: '#123552',
  income: '#3DDC97',
  danger: '#FF5C82',
  dangerSoft: '#3A1424',
  success: '#3DDC97',
  successSoft: '#0F3326',
  warning: '#FFB454',
  heroFrom: '#0D3557',
  heroTo: '#071422',
  chartIncome: '#2FA4F0',
  chartExpense: '#F26210',
  skeleton: '#1A2E44',
  overlay: 'rgba(0, 0, 0, 0.6)',
  tabBar: '#0C1C2D',
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  black: 'Poppins_800ExtraBold',
} as const;
