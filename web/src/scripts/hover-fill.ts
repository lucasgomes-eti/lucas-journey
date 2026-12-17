import { gsap } from 'gsap';

import { prefersReducedMotion, THEME_SWAP_END, themeSwapInProgress } from './motion';

/**
 * Hover fill (docs/design.md → Interaction motion): on every [data-hover-fill] control, a
 * circle grows from where the pointer enters until it covers the control, then shrinks
 * toward where the pointer leaves. Skipped for touch, the active pill, disabled controls
 * and reduced motion (CSS then does a plain colour change).
 */
let pointer: { x: number; y: number } | null = null;
/** Empties each control's fill toward a point given in viewport coordinates. */
const emptiers = new Map<HTMLElement, (clientX: number, clientY: number) => void>();

/** True if the mouse's last known position is inside the control. */
function pointerOver(el: HTMLElement): boolean {
  if (!pointer) return false;
  const box = el.getBoundingClientRect();
  return (
    pointer.x >= box.left &&
    pointer.x <= box.right &&
    pointer.y >= box.top &&
    pointer.y <= box.bottom
  );
}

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

  const emptyToward = (clientX: number, clientY: number): void => {
    const box = el.getBoundingClientRect();
    empty(clientX - box.left, clientY - box.top);
  };
  emptiers.set(el, emptyToward);

  el.addEventListener('pointerleave', (ev) => {
    // A theme switch's overlay fakes a leave; the switch-end handler below settles it.
    if (ev.pointerType === 'touch' || themeSwapInProgress()) return;
    emptyToward(ev.clientX, ev.clientY);
  });

  document.addEventListener(THEME_SWAP_END, () => {
    // :hover isn't reliable after a view transition (WebKit may not refresh it until the
    // mouse moves), so check the pointer's last known position against the control.
    if (el.classList.contains('filled') && !pointerOver(el)) {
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
  document.addEventListener(
    'pointermove',
    (ev) => {
      if (ev.pointerType === 'touch') return;
      pointer = { x: ev.clientX, y: ev.clientY };
      // After a view transition WebKit can lose track of what's under the pointer and then
      // never send pointerleave, so a fill left behind by a missed leave is emptied here.
      if (themeSwapInProgress()) return;
      for (const [el, emptyToward] of emptiers) {
        if (el.classList.contains('filled') && !pointerOver(el))
          emptyToward(ev.clientX, ev.clientY);
      }
    },
    { passive: true },
  );
  document.querySelectorAll<HTMLElement>('[data-hover-fill]').forEach(attach);
}
