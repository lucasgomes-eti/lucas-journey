import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { sections } from '../data/sections';
import {
  landingDistance,
  padOffset,
  SEPARATION_DROP,
  stageFor,
  type Stage,
  unitFor,
} from '../lib/flight';
import { prefersReducedMotion } from './motion';

/**
 * The rocket's flight (docs/design.md → Rocket animation storyboard), ported from the
 * prototype:
 * 1. lift-off from the pad on load (time-based), then an idle bob and flame flicker
 * 2. LiftOff → Projects: the 1st stage separates (scrubbed by scroll)
 * 3. Experience → Arrival: a surface rises, legs deploy, the engine cuts (scrubbed)
 * Scrolling back reverses 2 and 3. The rocket's state is on [data-rocket] as data-stage.
 * With reduced motion there's one still pose per section and nothing moves on its own.
 */
gsap.registerPlugin(ScrollTrigger);

const reduce = prefersReducedMotion();
const rocket = document.querySelector<HTMLElement>('[data-rocket]');
const lift = document.querySelector<HTMLElement>('[data-rocket-lift]');
const landEl = document.querySelector<HTMLElement>('[data-rocket-land]');
const bob = document.querySelector<HTMLElement>('[data-rocket-bob]');
const svg = document.querySelector<SVGSVGElement>('#rk-rocket');
const pad = document.querySelector<HTMLElement>('[data-pad]');
const ground = document.querySelector<HTMLElement>('[data-ground]');
const surface = document.querySelector<HTMLElement>('[data-surface]');
const dust = document.querySelector<HTMLElement>('[data-dust]');
const part = (id: string): Element | null => svg?.querySelector(`#${id}`) ?? null;
const stage1 = part('rk-stage1');
const flame1 = part('rk-flame1');
const flame2 = part('rk-flame2');
const legs = part('rk-legs');

if (rocket && lift && landEl && bob && svg && pad && ground && surface && dust && stage1) {
  /* Layout sizes, never transformed rectangles: the answer doesn't depend on the animation. */
  const rocketHeight = (): number => rocket.clientHeight;
  const unit = (): number => unitFor(rocketHeight());

  let lifted = reduce;
  let landed = false;
  let bobTween: gsap.core.Tween | null = null;

  gsap.set([stage1, flame1, flame2, legs], { transformOrigin: '50% 0%' });
  // The CSS starts the surface below the screen with translateY(110%). GSAP reads that back
  // as pixels in y, which yPercent alone would never clear, so own both from here on.
  gsap.set(surface, { y: 0, yPercent: 110 });

  /* 2. Separation: slide right, drop the 1st stage, light the 2nd. */
  const sep = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  sep
    .to(rocket, { x: () => window.innerWidth * 0.015, duration: 1 }, 0)
    .to(flame1, { opacity: 0, duration: 0.12 }, 0.42)
    .to(
      stage1,
      { y: 520, x: -40, rotation: -24, opacity: 0, duration: 0.58, ease: 'power2.in' },
      0.42,
    )
    .to(flame2, { opacity: 1, duration: 0.15 }, 0.5)
    .to(svg, { y: () => SEPARATION_DROP * unit(), duration: 0.5, ease: 'power1.inOut' }, 0.5);

  /* 3. Landing: the surface rises, the rocket slows onto it, legs out, engine off, dust. */
  const land = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  land
    .fromTo(surface, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'power2.out' }, 0)
    .fromTo(
      landEl,
      { y: 0 },
      {
        y: () => landingDistance(surface.offsetTop, rocket.offsetTop, rocketHeight()),
        duration: 1,
        ease: 'power3.out',
      },
      0,
    )
    .fromTo(
      legs,
      { opacity: 0, scaleY: 0.25 },
      { opacity: 1, scaleY: 1, duration: 0.3, ease: 'back.out(2)' },
      0.45,
    )
    .to(flame2, { scaleY: 0.35, duration: 0.3 }, 0.6)
    .to(flame2, { opacity: 0, duration: 0.08 }, 0.92)
    .fromTo(dust, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.1 }, 0.9);

  /** The bob stops on the ground and starts again on take-off. */
  const settle = (on: boolean): void => {
    if (on === landed) return;
    landed = on;
    if (!bobTween) return;
    if (on) {
      bobTween.pause();
      gsap.to(bob, { y: 0, duration: 0.4 });
    } else {
      bobTween.resume();
    }
  };

  const update = (): void => {
    const stage: Stage = stageFor({
      lifted,
      separation: sep.progress(),
      landing: land.progress(),
    });
    if (rocket.dataset.stage !== stage) rocket.dataset.stage = stage;
    settle(stage === 'landed');
  };
  sep.eventCallback('onUpdate', update);
  land.eventCallback('onUpdate', update);

  /* 1. Lift-off. Its parts (lift y, the flame's scale and its paths' opacity) belong to it
     alone, so jumping it to the end never undoes separation or landing. */
  let intro: gsap.core.Timeline | null = null;
  const finishLiftoff = (): void => {
    if (intro && intro.progress() < 1) intro.progress(1);
  };

  if (reduce) {
    rocket.dataset.stage = 'cruise';
  } else {
    gsap.set(lift, { y: padOffset(pad.offsetTop, rocket.offsetTop, rocketHeight()) });
    gsap.set(flame1, { scaleY: 0.05 });
    gsap.set(svg.querySelectorAll('#rk-flame1 path'), { opacity: 0 });
    intro = gsap.timeline({
      delay: 0.6,
      onComplete: () => {
        lifted = true;
        bobTween = gsap.to(bob, {
          y: -10,
          duration: 1.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
        if (landed) bobTween.pause();
        update();
      },
    });
    intro
      .to(svg.querySelectorAll('#rk-flame1 path'), { opacity: 1, duration: 0.6 }, 0)
      .to(flame1, { scaleY: 0.45, duration: 0.6, ease: 'power1.out' }, 0)
      .to(flame1, { scaleY: 1, duration: 0.4 })
      .to(lift, { y: 0, duration: 1.8, ease: 'power2.inOut' }, '-=0.2');

    gsap.to(svg.querySelectorAll('#rk-flame1 path, #rk-flame2 path'), {
      scaleY: 0.88,
      transformOrigin: '50% 0%',
      duration: 0.12,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      stagger: { each: 0.03, repeat: -1, yoyo: true },
    });

    /* The ground drops away as the rocket climbs. */
    gsap.to(ground, {
      y: () => window.innerHeight * 0.45,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '#liftoff',
        start: 'top top',
        end: 'bottom 35%',
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
  }

  if (reduce) {
    ScrollTrigger.create({
      trigger: '#projects',
      start: 'top 55%',
      onEnter: () => sep.progress(1),
      onLeaveBack: () => sep.progress(0),
    });
    ScrollTrigger.create({
      trigger: '#arrival',
      start: 'top 55%',
      onEnter: () => land.progress(1),
      onLeaveBack: () => land.progress(0),
    });
  } else {
    // Leaving LiftOff before the lift-off ends (a fast scroll or a deep link) finishes it.
    ScrollTrigger.create({
      trigger: '#projects',
      start: 'top 95%',
      end: 'top 25%',
      scrub: 0.6,
      animation: sep,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (self.progress > 0) finishLiftoff();
      },
    });
    ScrollTrigger.create({
      trigger: '#arrival',
      start: 'top bottom',
      end: 'top 15%',
      scrub: 0.6,
      animation: land,
      invalidateOnRefresh: true,
    });
  }

  /* Long jumps: a link to a section two or more away fades the flight layer out while the
     page scrolls, finishes the scrubbed timelines at the destination, and fades back in,
     so the visitor sees the destination's state instead of every stage replayed. */
  if (!reduce) {
    const ids: string[] = sections.map((s) => s.id);
    const root = document.documentElement;
    let settleTimer = 0;

    const nextFrame = (): Promise<void> =>
      new Promise((resolve) => requestAnimationFrame(() => resolve()));

    /** Ends the jump once the page has stopped scrolling, with every timeline at its goal. */
    const endJump = async (): Promise<void> => {
      if (!('jumping' in root.dataset)) return;
      // A pause in scroll events isn't proof the scroll is over (WebKit leaves gaps), so
      // wait until the position holds still for two frames.
      let y = window.scrollY;
      for (let still = 0; still < 2;) {
        await nextFrame();
        still = window.scrollY === y ? still + 1 : 0;
        y = window.scrollY;
      }
      window.removeEventListener('scroll', onScroll);
      ScrollTrigger.update();
      for (const trigger of ScrollTrigger.getAll()) {
        trigger.getTween()?.progress(1);
        trigger.animation?.progress(trigger.progress);
      }
      delete root.dataset.jumping;
    };
    const onScroll = (): void => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => void endJump(), 150);
    };

    document.addEventListener('click', (event) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const to = link ? ids.indexOf(link.hash.slice(1)) : -1;
      const from = ids.indexOf(document.body.dataset.scene ?? 'liftoff');
      if (to < 0 || Math.abs(to - from) < 2) return;
      root.dataset.jumping = '';
      finishLiftoff();
      window.addEventListener('scroll', onScroll, { passive: true });
      // Fallback for a scroll that never starts (already there, or blocked).
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => void endJump(), 400);
    });
  }

  /* A page that opens below LiftOff (a shared link, a reload) skips the lift-off. The
     browser may scroll to the #hash after this script runs, so check again on load. */
  const skipIfScrolled = (): void => {
    if (window.scrollY > window.innerHeight / 2) finishLiftoff();
  };
  skipIfScrolled();
  window.addEventListener('load', skipIfScrolled, { once: true });

  update();
}
