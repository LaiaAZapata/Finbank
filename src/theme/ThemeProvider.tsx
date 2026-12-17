import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { usePreferencesStore } from '@/state/preferencesStore';
import { dark, light, type Palette } from './tokens';

const ThemeContext = createContext<Palette>(light);

export function ThemeProvider({ children, forced }: { children: ReactNode; forced?: 'light' | 'dark' }) {
  const system = useColorScheme();
  const mode = usePreferencesStore((s) => s.themeMode);
  const palette = useMemo(() => {
    const scheme = forced ?? (mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode);
    return scheme === 'dark' ? dark : light;
  }, [forced, mode, system]);
  return <ThemeContext.Provider value={palette}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Palette {
  return useContext(ThemeContext);
}
