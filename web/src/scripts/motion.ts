/** True when the visitor asked the OS for less motion. Read once, at load. */
export const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Fired on document when a theme switch's view transition ends. While it runs, the
 * transition overlay covers the page and the browser reports pointer-leave on whatever is
 * under the pointer, even though the pointer hasn't moved.
 */
export const THEME_SWAP_END = 'theme-swap-end';

/** True while a theme switch's view transition is running. */
export const themeSwapInProgress = (): boolean =>
  document.documentElement.classList.contains('theme-swap');
