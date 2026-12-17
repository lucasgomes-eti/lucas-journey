export type Theme = 'light' | 'dark';

/** localStorage key holding the visitor's explicit choice. */
export const THEME_STORAGE_KEY = 'theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

export function oppositeTheme(theme: Theme): Theme {
  return theme === 'light' ? 'dark' : 'light';
}

/**
 * Sets data-theme on <html> before first paint: the saved choice if valid, else the OS
 * setting. Runs inline in <head> through {@link themeInitScript}, so it must stay
 * self-contained (no imports, no outer variables): it is serialised with toString().
 */
export function initTheme(storageKey: string): void {
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(storageKey);
  } catch {
    // Storage can be blocked (privacy settings); fall back to the OS setting.
  }
  const theme =
    stored === 'light' || stored === 'dark'
      ? stored
      : window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

/** The inline <head> script. */
export const themeInitScript = `(${initTheme.toString()})(${JSON.stringify(THEME_STORAGE_KEY)});`;
