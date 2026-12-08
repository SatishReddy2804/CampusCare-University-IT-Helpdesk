import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccentTheme, ThemeMode } from '../types';

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  accent: AccentTheme;
  reducedMotion: boolean;
  compactDensity: boolean;
  setMode: (mode: ThemeMode) => void;
  setAccent: (accent: AccentTheme) => void;
  setReducedMotion: (reduced: boolean) => void;
  setCompactDensity: (compact: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(
    () => (localStorage.getItem('cc_theme_mode') as ThemeMode) || 'system'
  );
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme);
  const [accent, setAccentState] = useState<AccentTheme>(
    () => (localStorage.getItem('cc_accent') as AccentTheme) || 'indigo'
  );
  const [reducedMotion, setReducedMotionState] = useState<boolean>(
    () => localStorage.getItem('cc_reduced_motion') === 'true'
  );
  const [compactDensity, setCompactDensityState] = useState<boolean>(
    () => localStorage.getItem('cc_compact_density') === 'true'
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme = mode === 'system' ? systemTheme : mode;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-accent', accent);
    if (reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true');
    } else {
      root.removeAttribute('data-reduced-motion');
    }
  }, [resolvedTheme, accent, reducedMotion]);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    localStorage.setItem('cc_theme_mode', next);
  };

  const setAccent = (next: AccentTheme) => {
    setAccentState(next);
    localStorage.setItem('cc_accent', next);
  };

  const setReducedMotion = (next: boolean) => {
    setReducedMotionState(next);
    localStorage.setItem('cc_reduced_motion', String(next));
  };

  const setCompactDensity = (next: boolean) => {
    setCompactDensityState(next);
    localStorage.setItem('cc_compact_density', String(next));
  };

  const value = useMemo(
    () => ({
      mode,
      resolvedTheme,
      accent,
      reducedMotion,
      compactDensity,
      setMode,
      setAccent,
      setReducedMotion,
      setCompactDensity,
    }),
    [mode, resolvedTheme, accent, reducedMotion, compactDensity]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
