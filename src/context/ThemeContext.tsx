import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeId = 'light' | 'dark' | 'emerald' | 'lavender';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  preview: {
    bg: string;
    surface: string;
    primary: string;
    text: string;
  };
}

export const THEME_STORAGE_KEY = 'skillswap_theme_v1';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'light',
    name: 'Light Mode',
    description: 'Clean indigo & white',
    preview: {
      bg: '#F8F9FF',
      surface: '#FFFFFF',
      primary: '#635BFF',
      text: '#272743',
    },
  },
  {
    id: 'dark',
    name: 'Dark Mode',
    description: 'Low-glare night studio',
    preview: {
      bg: '#11111F',
      surface: '#1C1C32',
      primary: '#A78BFA',
      text: '#F5F3FF',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald Mode',
    description: 'Calm botanical green',
    preview: {
      bg: '#EFFAF5',
      surface: '#FFFFFF',
      primary: '#059669',
      text: '#143D30',
    },
  },
  {
    id: 'lavender',
    name: 'Lavender Mode',
    description: 'Soft violet canvas',
    preview: {
      bg: '#F6F0FF',
      surface: '#FFFFFF',
      primary: '#9333EA',
      text: '#3B2458',
    },
  },
];

const VALID_THEMES = new Set<ThemeId>(['light', 'dark', 'emerald', 'lavender']);

function getInitialTheme(): ThemeId {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (stored && VALID_THEMES.has(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function applyThemeToDom(theme: ThemeId): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

interface ThemeContextValue {
  theme: ThemeId;
  activeTheme: ThemeOption;
  themes: ThemeOption[];
  setTheme: (theme: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeId>(getInitialTheme);

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeId) => {
    if (!VALID_THEMES.has(next)) return;
    setThemeState(next);
  }, []);

  const activeTheme = useMemo(
    () => THEME_OPTIONS.find((item) => item.id === theme) || THEME_OPTIONS[0],
    [theme]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      activeTheme,
      themes: THEME_OPTIONS,
      setTheme,
    }),
    [theme, activeTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
