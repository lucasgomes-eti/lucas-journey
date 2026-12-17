/**
 * Geometry of the nav frame: a Gothic lancet window laid on its side (a pointed arch at
 * each end), inside a stone wall whose roof follows the arch and then runs straight to a
 * point, with crockets, cross finials and quatrefoil roses. Ported from the prototype.
 * Pure functions: numbers in, SVG path strings and points out.
 */

export interface Point {
  x: number;
  y: number;
}

/** Rounds to 0.1 so path strings stay short. */
export const round1 = (n: number): number => Math.round(n * 10) / 10;

/** Arch radius as a multiple of the window height. */
export const ARCH_RATIO = 1.8;

export interface Lancet {
  /** x where the straight top edge ends and the arch begins. */
  a: number;
  /** x of the arch's point (left side); 0 when the inset is 0. */
  tip: number;
  /** Closed SVG path. */
  d: string;
}

/** A W×H lancet window, inset by `inset` on every side. */
export function lancet(W: number, H: number, inset: number): Lancet {
  const r = ARCH_RATIO * H;
  const a = Math.sqrt(r * H - (H * H) / 4);
  const rr = r - inset;
  const top = inset;
  const bot = H - inset;
  const mid = H / 2;
  const tip = a - Math.sqrt(rr * rr - (r - mid) ** 2);
  const A = `A${round1(rr)} ${round1(rr)} 0 0 1`;
  const d =
    `M${round1(a)} ${top}H${round1(W - a)}${A} ${round1(W - tip)} ${mid}${A} ${round1(W - a)} ${bot}` +
    `H${round1(a)}${A} ${round1(tip)} ${mid}${A} ${round1(a)} ${top}Z`;
  return { a, tip, d };
}

/** A quatrefoil (four-lobed rose) centred on (cx, cy) with overall radius R. */
export function quatrefoil(cx: number, cy: number, R: number): string {
  const s = 0.38 * R;
  const q = 0.36 * R;
  const p = (s - Math.sqrt(2 * q * q - s * s)) / 2;
  const A = `A${round1(q)} ${round1(q)} 0 1 1`;
  return (
    `M${round1(cx + p)} ${round1(cy - p)}${A} ${round1(cx + p)} ${round1(cy + p)}` +
    `${A} ${round1(cx - p)} ${round1(cy + p)}${A} ${round1(cx - p)} ${round1(cy - p)}` +
    `${A} ${round1(cx + p)} ${round1(cy - p)}Z`
  );
}

export interface Hood {
  /** Upper-left tangent point where the arched roof turns into the straight slope. */
  q: Point;
  /** Arch centre the roof is concentric with. */
  centre: Point;
  /** Roof radius. */
  radius: number;
  d: string;
}

/**
 * The roof: offset `gap` outside the window's arch, then a straight tangent slope to a
 * point `L` beyond each end of the window.
 */
export function hood(W: number, H: number, gap: number, L: number): Hood {
  const mid = H / 2;
  const a = lancet(W, H, 1).a;
  const r0 = ARCH_RATIO * H;
  const centre = { x: a, y: r0 };
  const rho = r0 + gap;
  const tx = -L;
  const ty = mid;
  const dx = tx - centre.x;
  const dy = ty - centre.y;
  const dist = Math.hypot(dx, dy);
  const phi = Math.atan2(dy, dx);
  const beta = Math.acos(rho / dist);
  const [qx, qy] = [phi + beta, phi - beta]
    .map((an): [number, number] => [centre.x + rho * Math.cos(an), centre.y + rho * Math.sin(an)])
    .sort((u, v) => u[1] - v[1])[0] as [number, number];
  const A = `A${round1(rho)} ${round1(rho)} 0 0 1`;
  const d =
    `M${round1(a)} ${-gap}H${round1(W - a)}${A} ${round1(W - qx)} ${round1(qy)}` +
    `L${round1(W + L)} ${mid}L${round1(W - qx)} ${round1(H - qy)}${A} ${round1(W - a)} ${H + gap}` +
    `H${round1(a)}${A} ${round1(qx)} ${round1(H - qy)}L${round1(-L)} ${mid}L${round1(qx)} ${round1(qy)}` +
    `${A} ${round1(a)} ${-gap}Z`;
  return { q: { x: qx, y: qy }, centre, radius: rho, d };
}

export interface Rose {
  cx: number;
  cy: number;
  R: number;
}

export interface Knob {
  x: number;
  y: number;
  r: number;
}

export interface Frame {
  /** Room the frame needs outside the window box on each side, in px (CSS --ext). */
  ext: number;
  /** How far the roof point sits beyond each window end. */
  L: number;
  window: string;
  windowInner: string;
  roof: string;
  roofInner: string;
  joints: string;
  crockets: string;
  crocketKnobs: Knob[];
  finials: string;
  finialKnobs: Knob[];
  roses: Rose[];
  foils: string;
}

/** Wall band above and below the window, in px. */
export const WALL_BAND = 4;
/** Rose radius on desktop. */
export const ROSE_RADIUS = 8;
/** Minimum gap between a rose and the roof slope. */
export const ROSE_CLEARANCE = 5;

/**
 * Everything the nav frame draws for a window box W×H. `compact` is the phone version:
 * the roof follows the arch with cross finials only, no roses or crockets.
 */
export function buildFrame(W: number, H: number, compact: boolean): Frame {
  const mid = H / 2;
  const g = WALL_BAND;
  const R = compact ? 0 : ROSE_RADIUS;
  const win1 = lancet(W, H, 1);
  const win2 = lancet(W, H, 5);
  const a = win1.a;
  const rx = win1.tip - R - 4; // rose centre, left side
  const X = (x: number, flip: boolean): number => round1(flip ? W - x : x);

  // Push the roof point out until the slope clears the rose.
  const tipOut = -lancet(W, H, -g).tip;
  let L = tipOut + 6;
  let h = hood(W, H, g, L);
  if (R) {
    for (; L < 300; L += 1) {
      h = hood(W, H, g, L);
      const len = Math.hypot(h.q.x + L, h.q.y - mid);
      const clearance = Math.abs((h.q.y - mid) * (rx + L)) / len;
      if (clearance >= R + ROSE_CLEARANCE) break;
    }
  }
  const sin = (mid - h.q.y) / Math.hypot(h.q.x + L, mid - h.q.y);
  const roofInner = hood(W, H, g - 2, L - 2 / sin).d;

  // Stone joints: vertical courses in the gables, ticks along the wall bands.
  let joints = '';
  for (let x = a - 8; x > -L; x -= 8) {
    joints += `M${round1(x)} ${-g}V${H + g}M${round1(W - x)} ${-g}V${H + g}`;
  }
  for (let x = a + 14; x < W - a; x += 22) {
    joints += `M${round1(x)} ${-g}V0M${round1(x + 9)} ${H}V${H + g}`;
  }

  // Crockets on the straight slopes, curling toward the roof point.
  const n = compact ? 0 : 2;
  let crockets = '';
  const crocketKnobs: Knob[] = [];
  for (const flip of [false, true]) {
    for (const upper of [true, false]) {
      const qy = upper ? h.q.y : H - h.q.y;
      const ux0 = h.q.x + L;
      const uy0 = qy - mid;
      const len = Math.hypot(ux0, uy0);
      const ux = ux0 / len;
      const uy = uy0 / len;
      const nx = uy < 0 ? uy : -uy;
      const ny = uy < 0 ? -ux : ux;
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1);
        const px = -L + ux0 * t;
        const py = mid + uy0 * t;
        const ex = px + 5 * nx - 2.5 * ux;
        const ey = py + 5 * ny - 2.5 * uy;
        crockets += `M${X(px, flip)} ${round1(py)}Q${X(px + 4 * nx, flip)} ${round1(py + 4 * ny)} ${X(ex, flip)} ${round1(ey)}`;
        crocketKnobs.push({ x: X(ex, flip), y: round1(ey), r: 2 });
      }
    }
  }

  // A cross finial past each roof point.
  const k = compact ? 0.8 : 1;
  const crossX = -L - 9 * k;
  const tipX = -L - 15 * k;
  const arm = 6 * k;
  let finials = '';
  const finialKnobs: Knob[] = [];
  for (const flip of [false, true]) {
    finials += `M${X(-L, flip)} ${mid}H${X(tipX, flip)}M${X(crossX, flip)} ${round1(mid - arm)}V${round1(mid + arm)}`;
    for (const [x, y] of [
      [tipX, mid],
      [crossX, mid - arm],
      [crossX, mid + arm],
    ] as const) {
      finialKnobs.push({ x: X(x, flip), y: round1(y), r: round1(1.9 * k) });
    }
  }

  const roses: Rose[] = R
    ? [
        { cx: X(rx, false), cy: mid, R },
        { cx: X(rx, true), cy: mid, R },
      ]
    : [];
  const foils = R ? quatrefoil(rx, mid, R - 2) + quatrefoil(W - rx, mid, R - 2) : '';

  return {
    ext: Math.ceil(L + 17 * k),
    L,
    window: win1.d,
    windowInner: win2.d,
    roof: h.d,
    roofInner,
    joints,
    crockets,
    crocketKnobs,
    finials,
    finialKnobs,
    roses,
    foils,
  };
}
