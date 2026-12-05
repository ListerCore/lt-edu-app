import type { ReactNode } from 'react';
import type { SiteConfig } from '@/lib/types';

export type Theme = 'light' | 'dark' | 'system';

export type ResolvedTheme = 'light' | 'dark';

export interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
}

export interface ThemeProviderProps {
  children: ReactNode;
}

export interface ThemeSwitcherProps {
  className?: string;
}

export interface AppProvidersProps {
  children: ReactNode;
  site: SiteConfig;
}
