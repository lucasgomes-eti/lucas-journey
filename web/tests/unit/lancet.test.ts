import { describe, expect, it } from 'vitest';

import {
  ARCH_RATIO,
  buildFrame,
  hood,
  lancet,
  quatrefoil,
  ROSE_CLEARANCE,
  ROSE_RADIUS,
} from '../../src/lib/geometry/lancet';

const W = 520;
const H = 50;

/** Element i of a list, failing the test if it is missing. */
function at<T>(list: readonly T[], i: number): T {
  const item = list[i];
  if (item === undefined) throw new Error(`missing item ${i}`);
  return item;
}

describe('lancet', () => {
  it('puts the arch tip on the box edge when there is no inset', () => {
    expect(lancet(W, H, 0).tip).toBeCloseTo(0, 6);
  });

  it('moves the tip inward as the inset grows', () => {
    const tips = [1, 3, 5].map((d) => lancet(W, H, d).tip);
    expect(tips[0]).toBeGreaterThan(0);
    expect(at(tips, 1)).toBeGreaterThan(at(tips, 0));
    expect(at(tips, 2)).toBeGreaterThan(at(tips, 1));
  });

  it('starts the arch where a circle of radius 1.8H meets the top edge', () => {
    const r = ARCH_RATIO * H;
    expect(lancet(W, H, 1).a).toBeCloseTo(Math.sqrt(r * H - (H * H) / 4), 6);
  });

  it('draws a closed path with two arcs per end, mirrored about the centre', () => {
    const { d, a, tip } = lancet(W, H, 1);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.match(/A/g)).toHaveLength(4);
    expect(d).toContain(` ${Math.round((W - tip) * 10) / 10} ${H / 2}`);
    expect(d).toContain(`H${Math.round((W - a) * 10) / 10}`);
  });
});

describe('hood', () => {
  it('meets the straight slope at a true tangent point', () => {
    const L = 30;
    const h = hood(W, H, 4, L);
    const toCentre = { x: h.q.x - h.centre.x, y: h.q.y - h.centre.y };
    const toPoint = { x: h.q.x + L, y: h.q.y - H / 2 };
    // q lies on the roof circle…
    expect(Math.hypot(toCentre.x, toCentre.y)).toBeCloseTo(h.radius, 6);
    // …and the radius is perpendicular to the slope there.
    expect(toCentre.x * toPoint.x + toCentre.y * toPoint.y).toBeCloseTo(0, 4);
  });

  it('picks the upper tangent point', () => {
    expect(hood(W, H, 4, 30).q.y).toBeLessThan(H / 2);
  });
});

describe('quatrefoil', () => {
  it('is a closed shape of four arcs', () => {
    const d = quatrefoil(20, 25, 6);
    expect(d.match(/A/g)).toHaveLength(4);
    expect(d.endsWith('Z')).toBe(true);
  });
});

describe('buildFrame', () => {
  it('draws two mirrored roses with clearance from the roof on desktop', () => {
    const f = buildFrame(W, H, false);
    expect(f.roses).toHaveLength(2);
    const left = at(f.roses, 0);
    const right = at(f.roses, 1);
    expect(left.cx + right.cx).toBeCloseTo(W, 0);
    expect(left.R).toBe(ROSE_RADIUS);

    // Distance from the left rose centre to the upper-left roof slope.
    const h = hood(W, H, 4, f.L);
    const ux = h.q.x + f.L;
    const uy = h.q.y - H / 2;
    const clearance = Math.abs(uy * (left.cx + f.L)) / Math.hypot(ux, uy);
    expect(clearance).toBeGreaterThanOrEqual(ROSE_RADIUS + ROSE_CLEARANCE - 0.1);
  });

  it('adds two crockets per slope on desktop', () => {
    expect(buildFrame(W, H, false).crocketKnobs).toHaveLength(8);
  });

  it('drops roses and crockets on phones but keeps the cross finials', () => {
    const f = buildFrame(W, H, true);
    expect(f.roses).toHaveLength(0);
    expect(f.foils).toBe('');
    expect(f.crocketKnobs).toHaveLength(0);
    expect(f.finialKnobs).toHaveLength(6);
  });

  it('needs less room beside the window on phones', () => {
    expect(buildFrame(W, H, true).ext).toBeLessThan(buildFrame(W, H, false).ext);
  });

  it('places the finial knobs symmetrically', () => {
    const xs = buildFrame(W, H, false).finialKnobs.map((k) => k.x);
    const left = xs.slice(0, 3);
    const right = xs.slice(3);
    left.forEach((x, i) => expect(x + at(right, i)).toBeCloseTo(W, 0));
  });
});
