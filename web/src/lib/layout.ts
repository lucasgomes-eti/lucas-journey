/**
 * Phone layout variants under comparison (docs/plan.md → Phase 3):
 * A, the rocket at the right beside a narrower column (default);
 * B, the rocket behind the content at low opacity (`?layout=b`).
 * Desktop and tablet ignore the variant.
 */
export type Layout = 'a' | 'b';

/** Reads the variant from a query string such as "?layout=b". */
export function layoutFromSearch(search: string): Layout {
  return new URLSearchParams(search).get('layout')?.toLowerCase() === 'b' ? 'b' : 'a';
}

/**
 * Sets data-layout on <html> before first paint. Runs inline in <head> through
 * {@link layoutInitScript}, so it must stay self-contained (serialised with toString()).
 */
export function initLayout(): void {
  const variant = new URLSearchParams(window.location.search).get('layout');
  document.documentElement.dataset.layout = variant?.toLowerCase() === 'b' ? 'b' : 'a';
}

export const layoutInitScript = `(${initLayout.toString()})();`;
