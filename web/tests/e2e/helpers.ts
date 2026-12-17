import type { Page } from '@playwright/test';

/** True when the page runs with "reduce motion" on (the reduced-motion project). */
export const prefersReducedMotion = (page: Page): Promise<boolean> =>
  page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/** Jumps (no smooth scroll) so a section's top sits under the nav. */
export const scrollToSection = (page: Page, id: string): Promise<void> =>
  page.evaluate((sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, id);

/** Animations currently running on the page (CSS, Web Animations, view transitions). */
export const runningAnimations = (page: Page): Promise<number> =>
  page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
