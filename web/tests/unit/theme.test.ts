import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  initTheme,
  isTheme,
  oppositeTheme,
  THEME_STORAGE_KEY,
  themeInitScript,
} from '../../src/lib/theme';

interface FakeEnv {
  stored?: string | null;
  storageThrows?: boolean;
  prefersLight?: boolean;
}

/** Stubs the globals initTheme touches and returns the <html> element it writes to. */
function stubBrowser({ stored = null, storageThrows = false, prefersLight = false }: FakeEnv) {
  const root = { dataset: {} as Record<string, string>, style: {} as Record<string, string> };
  vi.stubGlobal('document', { documentElement: root });
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => {
        if (storageThrows) throw new Error('blocked');
        return key === THEME_STORAGE_KEY ? stored : null;
      },
    },
    matchMedia: (query: string) => ({
      matches: query === '(prefers-color-scheme: light)' && prefersLight,
    }),
  });
  return root;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('initTheme', () => {
  it.each([
    { prefersLight: true, expected: 'light' },
    { prefersLight: false, expected: 'dark' },
  ])(
    'follows the OS setting on a first visit (light: $prefersLight)',
    ({ prefersLight, expected }) => {
      const root = stubBrowser({ prefersLight });
      initTheme(THEME_STORAGE_KEY);
      expect(root.dataset.theme).toBe(expected);
    },
  );

  it('lets a saved choice win over the OS setting', () => {
    const root = stubBrowser({ stored: 'dark', prefersLight: true });
    initTheme(THEME_STORAGE_KEY);
    expect(root.dataset.theme).toBe('dark');
    expect(root.style.colorScheme).toBe('dark');
  });

  it('ignores an invalid saved value', () => {
    const root = stubBrowser({ stored: 'purple', prefersLight: true });
    initTheme(THEME_STORAGE_KEY);
    expect(root.dataset.theme).toBe('light');
  });

  it('falls back to the OS setting when storage is blocked', () => {
    const root = stubBrowser({ storageThrows: true, prefersLight: true });
    initTheme(THEME_STORAGE_KEY);
    expect(root.dataset.theme).toBe('light');
  });
});

describe('themeInitScript', () => {
  it('runs on its own, without imports or outer variables', () => {
    const root = stubBrowser({ stored: 'light' });
    new Function(themeInitScript)();
    expect(root.dataset.theme).toBe('light');
  });
});

describe('helpers', () => {
  it('recognises the two themes only', () => {
    expect(isTheme('light')).toBe(true);
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('Light')).toBe(false);
    expect(isTheme(null)).toBe(false);
  });

  it('flips the theme', () => {
    expect(oppositeTheme('light')).toBe('dark');
    expect(oppositeTheme('dark')).toBe('light');
  });
});
