import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { sections } from '../data/sections';
import { prefersReducedMotion } from './motion';

/**
 * Scroll spy: the section crossing the middle of the viewport is the active one. Its pill
 * gets aria-current="location" (and scrolls into view inside the window on phones), and
 * <body data-scene> names it for the backdrops in later phases.
 */
gsap.registerPlugin(ScrollTrigger);

const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-section-link]')];
const row = document.querySelector<HTMLElement>('[data-pills]');

function setActive(id: string): void {
  document.body.dataset.scene = id;
  let active: HTMLAnchorElement | undefined;
  for (const link of links) {
    const on = link.dataset.sectionLink === id;
    if (on) {
      link.setAttribute('aria-current', 'location');
      active = link;
    } else {
      link.removeAttribute('aria-current');
    }
  }
  if (active && row && row.scrollWidth > row.clientWidth) {
    row.scrollTo({
      left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }
}

for (const { id } of sections) {
  const el = document.getElementById(id);
  if (!el) continue;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 50%',
    end: 'bottom 50%',
    onToggle: (self) => {
      if (self.isActive) setActive(id);
    },
  });
}
