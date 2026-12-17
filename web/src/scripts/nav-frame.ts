import { buildFrame, type Knob } from '../lib/geometry/lancet';

/** Below this viewport width the frame drops its roses and crockets. */
export const COMPACT_BELOW = 640;

const win = document.querySelector<HTMLElement>('[data-nav-window]');
const frame = win?.querySelector<SVGSVGElement>('[data-nav-frame]');

const knobs = (list: Knob[]): string =>
  list.map((k) => `<circle class="knob" cx="${k.x}" cy="${k.y}" r="${k.r}"/>`).join('');

/** Redraws the frame to the window's current size, so the arches never stretch. */
function draw(): void {
  if (!win || !frame) return;
  const W = win.clientWidth;
  const H = win.clientHeight;
  if (!W || !H) return;
  const compact = window.innerWidth < COMPACT_BELOW;
  const f = buildFrame(W, H, compact);
  const roses = f.roses
    .map(
      (r) =>
        `<circle class="ring" cx="${r.cx}" cy="${r.cy}" r="${r.R}"/>` +
        `<circle class="roof-inner" cx="${r.cx}" cy="${r.cy}" r="${r.R - 2}"/>`,
    )
    .join('');

  win.style.setProperty('--ext', `${f.ext}px`);
  win.dataset.frame = compact ? 'compact' : 'full';
  frame.setAttribute('viewBox', `0 0 ${W} ${H}`);
  frame.innerHTML = `
    <defs><clipPath id="nav-wall"><path d="${f.roof}"/></clipPath></defs>
    <path class="wall" d="${f.roof}"/>
    <path class="joint" clip-path="url(#nav-wall)" d="${f.joints}"/>
    <path class="fill" d="${f.window}"/>
    <path class="crocket" d="${f.crockets}"/>${knobs(f.crocketKnobs)}
    <path class="finial" d="${f.finials}"/>${knobs(f.finialKnobs)}
    <path class="roof" d="${f.roof}"/>
    <path class="roof-inner" d="${f.roofInner}"/>
    ${roses}${f.foils ? `<path class="foil" d="${f.foils}"/>` : ''}
    <path class="window" d="${f.window}"/>
    <path class="window-inner" d="${f.windowInner}"/>`;
}

if (win) {
  new ResizeObserver(draw).observe(win);
  window.addEventListener('resize', draw);
  draw();
}
