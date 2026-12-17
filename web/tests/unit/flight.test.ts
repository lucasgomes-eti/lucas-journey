import { describe, expect, it } from 'vitest';

import {
  FEET_Y,
  landingDistance,
  LANDED_AT,
  meteorField,
  NOZZLE_Y,
  padOffset,
  SEPARATED_AT,
  SEPARATION_DROP,
  stageFor,
  unitFor,
  VIEWBOX_HEIGHT,
} from '../../src/lib/flight';

describe('stageFor', () => {
  it('sits on the pad until lift-off finishes', () => {
    expect(stageFor({ lifted: false, separation: 0, landing: 0 })).toBe('pad');
  });

  it('cruises after lift-off', () => {
    expect(stageFor({ lifted: true, separation: 0, landing: 0 })).toBe('cruise');
    expect(stageFor({ lifted: true, separation: SEPARATED_AT - 0.01, landing: 0 })).toBe('cruise');
  });

  it('counts the 1st stage as gone from the separation threshold', () => {
    expect(stageFor({ lifted: true, separation: SEPARATED_AT, landing: 0 })).toBe('separated');
    expect(stageFor({ lifted: true, separation: 1, landing: LANDED_AT - 0.01 })).toBe('separated');
  });

  it('lands from the landing threshold, whatever came before', () => {
    expect(stageFor({ lifted: true, separation: 1, landing: LANDED_AT })).toBe('landed');
    expect(stageFor({ lifted: false, separation: 0, landing: 1 })).toBe('landed');
  });
});

describe('padOffset', () => {
  it('moves the nozzles exactly onto the pad', () => {
    const rocketTop = 81;
    const rocketHeight = 738;
    const padTop = 782;
    const offset = padOffset(padTop, rocketTop, rocketHeight);
    const nozzleAfter = rocketTop + offset + rocketHeight * (NOZZLE_Y / VIEWBOX_HEIGHT);
    expect(nozzleAfter).toBeCloseTo(padTop, 6);
  });

  it('is zero when the nozzles already rest on the pad', () => {
    expect(padOffset(100 + 712 * (NOZZLE_Y / VIEWBOX_HEIGHT), 100, 712)).toBeCloseTo(0, 6);
  });
});

describe('landingDistance', () => {
  it('brings the separated rocket’s feet down to the surface', () => {
    const rocketTop = 81;
    const rocketHeight = 738;
    const surfaceTop = 756;
    const d = landingDistance(surfaceTop, rocketTop, rocketHeight);
    const unit = unitFor(rocketHeight);
    const feetAfter = rocketTop + d + (FEET_Y + SEPARATION_DROP) * unit;
    expect(feetAfter).toBeCloseTo(surfaceTop, 6);
  });

  it('scales with the rocket’s size', () => {
    const small = landingDistance(500, 50, 356);
    const large = landingDistance(500, 50, 712);
    expect(small).toBeGreaterThan(large);
  });
});

describe('meteorField', () => {
  it('is the same on every call', () => {
    expect(meteorField(14)).toEqual(meteorField(14));
  });

  it('keeps every meteor on screen and falling', () => {
    for (const m of meteorField(14)) {
      expect(m.left).toBeGreaterThanOrEqual(0);
      expect(m.left).toBeLessThan(100);
      expect(m.duration).toBeGreaterThan(0);
      expect(m.delay).toBeLessThanOrEqual(0);
      expect(m.still).toBeGreaterThanOrEqual(10);
      expect(m.still).toBeLessThan(80);
    }
  });

  it('spreads meteors across the width', () => {
    const lefts = new Set(meteorField(14).map((m) => m.left));
    expect(lefts.size).toBe(14);
  });
});
