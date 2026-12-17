import { gsap } from 'gsap';

import { isTheme, oppositeTheme, THEME_STORAGE_KEY, type Theme } from '../lib/theme';
import { prefersReducedMotion, THEME_SWAP_END } from './motion';

/**
 * Theme toggle with the light-source reveal (docs/design.md → Interaction motion):
 * going light, the new theme grows out of the button as a circle (0.8 s, ease in-out);
 * going dark, the light shrinks back into it (0.75 s, slow start like a lamp switching
 * off). No View Transitions support or reduced motion: an instant switch.
 */
const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');

const currentTheme = (): Theme => (isTheme(root.dataset.theme) ? root.dataset.theme : 'dark');

const syncLabel = (): void => {
  if (button) button.setAttribute('aria-label', `Switch to ${oppositeTheme(currentTheme())} theme`);
};

const applyTheme = (theme: Theme): void => {
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  syncLabel();
};

const reveal = (button: HTMLButtonElement, next: Theme): void => {
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const toDark = next === 'dark';
  const direction = toDark ? 'to-dark' : 'to-light';

  root.classList.add('theme-swap', direction);
  const transition = document.startViewTransition(() => applyTheme(next));
  transition.ready
    .then(() => {
      const big = `circle(${radius}px at ${x}px ${y}px)`;
      const small = `circle(0px at ${x}px ${y}px)`;
      root.animate(
        { clipPath: toDark ? [big, small] : [small, big] },
        {
          duration: toDark ? 750 : 800,
          easing: toDark ? 'cubic-bezier(.55,0,.75,.3)' : 'cubic-bezier(.65,0,.35,1)',
          pseudoElement: toDark ? '::view-transition-old(root)' : '::view-transition-new(root)',
        },
      );
      gsap.fromTo(
        '[data-theme-icon]',
        { rotate: toDark ? 120 : -120, scale: 0.4 },
        { rotate: 0, scale: 1, duration: 0.6, ease: 'back.out(2)' },
      );
    })
    .catch(() => {
      // The transition was skipped (e.g. the tab was hidden); the theme is applied anyway.
    });
  transition.finished.finally(() => {
    root.classList.remove('theme-swap', direction);
    document.dispatchEvent(new Event(THEME_SWAP_END));
  });
};

if (button) {
  button.addEventListener('click', () => {
    const next = oppositeTheme(currentTheme());
    if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
      applyTheme(next);
      return;
    }
    reveal(button, next);
  });
  syncLabel();
}
