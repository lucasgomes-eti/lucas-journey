import { gsap } from 'gsap';

import { prefersReducedMotion, THEME_SWAP_END, themeSwapInProgress } from './motion';

/**
 * Hover fill (docs/design.md → Interaction motion): on every [data-hover-fill] control, a
 * circle grows from where the pointer enters until it covers the control, then shrinks
 * toward where the pointer leaves. Skipped for touch, the active pill, disabled controls
 * and reduced motion (CSS then does a plain colour change).
 */
function attach(el: HTMLElement): void {
  const dot = document.createElement('span');
  dot.className = 'hfill';
  dot.setAttribute('aria-hidden', 'true');
  el.prepend(dot);
  let originX = 0;
  let originY = 0;

  el.addEventListener('pointerenter', (ev) => {
    if (
      ev.pointerType === 'touch' ||
      el.classList.contains('filled') ||
      el.hasAttribute('aria-current') ||
      el.matches(':disabled')
    ) {
      return;
    }
    const box = el.getBoundingClientRect();
    const x = ev.clientX - box.left;
    const y = ev.clientY - box.top;
    const d = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    originX = x - d / 2;
    originY = y - d / 2;
    gsap.killTweensOf(dot);
    gsap.set(dot, {
      width: d,
      height: d,
      x: originX,
      y: originY,
      scale: 0,
      transformOrigin: '50% 50%',
    });
    gsap.to(dot, { scale: 1, duration: 0.5, ease: 'power3.out' });
    el.classList.add('filled');
  });

  /** Shrinks the circle toward (x, y), in the control's own coordinates. */
  const empty = (x: number, y: number): void => {
    el.classList.remove('filled');
    const scale = Number(gsap.getProperty(dot, 'scale'));
    if (!scale) return;
    gsap.killTweensOf(dot);
    // Keep the circle's visible edge in place, then shrink toward the exit point.
    const w = dot.offsetWidth;
    const px = x - originX;
    const py = y - originY;
    gsap.set(dot, {
      transformOrigin: `${px}px ${py}px`,
      x: originX - (px - w / 2) * (1 - scale),
      y: originY - (py - w / 2) * (1 - scale),
    });
    gsap.to(dot, { scale: 0, duration: 0.45, ease: 'power3.inOut' });
  };

  el.addEventListener('pointerleave', (ev) => {
    // A theme switch's overlay fakes a leave; the switch-end handler below settles it.
    if (ev.pointerType === 'touch' || themeSwapInProgress()) return;
    const box = el.getBoundingClientRect();
    empty(ev.clientX - box.left, ev.clientY - box.top);
  });

  document.addEventListener(THEME_SWAP_END, () => {
    if (el.classList.contains('filled') && !el.matches(':hover')) {
      empty(el.offsetWidth / 2, el.offsetHeight / 2);
    }
  });

  // Clicking a pill makes it active, and the active pill never shows the fill.
  el.addEventListener('click', () => {
    if (el.hasAttribute('aria-current')) {
      el.classList.remove('filled');
      gsap.killTweensOf(dot);
      gsap.set(dot, { scale: 0 });
    }
  });
}

if (!prefersReducedMotion()) {
  document.querySelectorAll<HTMLElement>('[data-hover-fill]').forEach(attach);
}
