import { afterEach, describe, expect, it, vi } from 'vitest';

import { layoutFromSearch, layoutInitScript } from '../../src/lib/layout';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('layoutFromSearch', () => {
  it('defaults to variant A', () => {
    expect(layoutFromSearch('')).toBe('a');
    expect(layoutFromSearch('?layout=c')).toBe('a');
  });

  it('picks variant B from ?layout=b, in any case', () => {
    expect(layoutFromSearch('?layout=b')).toBe('b');
    expect(layoutFromSearch('?x=1&layout=B')).toBe('b');
  });
});

describe('layoutInitScript', () => {
  it.each([
    ['?layout=b', 'b'],
    ['', 'a'],
  ])('runs on its own and sets data-layout for %j', (search, expected) => {
    const root = { dataset: {} as Record<string, string> };
    vi.stubGlobal('document', { documentElement: root });
    vi.stubGlobal('window', { location: { search } });
    new Function(layoutInitScript)();
    expect(root.dataset.layout).toBe(expected);
  });
});
