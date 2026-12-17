/**
 * Flight maths for the rocket (docs/design.md → Rocket animation storyboard). Pure functions
 * on layout sizes, never on transformed rectangles (a lesson from the prototype), so they
 * give the same answer whatever the animation is doing.
 */

/** Height of the rocket SVG's viewBox (0 0 200 712). */
export const VIEWBOX_HEIGHT = 712;
/** y of the 1st stage's nozzle exits, in viewBox units: where the rocket sits on the pad. */
export const NOZZLE_Y = 584;
/** y of the landing-leg feet, in viewBox units. */
export const FEET_Y = 320;
/** After separation the remaining rocket moves down this far (viewBox units). */
export const SEPARATION_DROP = 150;

/** One of the rocket's states, exposed as data-stage for tests and later phases. */
export type Stage = 'pad' | 'cruise' | 'separated' | 'landed';

/** Separation timeline progress from which the 1st stage counts as gone. */
export const SEPARATED_AT = 0.5;
/** Landing timeline progress from which the rocket counts as down (legs out, engine cutting). */
export const LANDED_AT = 0.6;

export interface FlightProgress {
  /** True once the lift-off from the pad has finished (or was skipped). */
  lifted: boolean;
  /** 0–1 progress of the stage-separation timeline. */
  separation: number;
  /** 0–1 progress of the landing timeline. */
  landing: number;
}

/** Maps the timelines' progress to the rocket's stage. */
export function stageFor({ lifted, separation, landing }: FlightProgress): Stage {
  if (landing >= LANDED_AT) return 'landed';
  if (separation >= SEPARATED_AT) return 'separated';
  return lifted ? 'cruise' : 'pad';
}

/** Px per viewBox unit for a rocket drawn `rocketHeight` px tall. */
export const unitFor = (rocketHeight: number): number => rocketHeight / VIEWBOX_HEIGHT;

/**
 * How far to move the rocket down so its nozzles rest on the pad, in px.
 * `rocketTop` and `rocketHeight` are the rocket box's layout position and height;
 * `padTop` is the top of the pad.
 */
export function padOffset(padTop: number, rocketTop: number, rocketHeight: number): number {
  return padTop - (rocketTop + rocketHeight * (NOZZLE_Y / VIEWBOX_HEIGHT));
}

/**
 * How far to move the separated rocket down so its feet touch a surface whose top is
 * `surfaceTop` px from the top of the viewport.
 */
export function landingDistance(
  surfaceTop: number,
  rocketTop: number,
  rocketHeight: number,
): number {
  const feet = rocketTop + rocketHeight * ((FEET_Y + SEPARATION_DROP) / VIEWBOX_HEIGHT);
  return surfaceTop - feet;
}

export interface Meteor {
  /** Horizontal position, % of the viewport width. */
  left: number;
  /** Seconds per fall. */
  duration: number;
  /** Negative delay so meteors start mid-fall instead of all at once. */
  delay: number;
  /** Resting height with reduced motion, % of the viewport height. */
  still: number;
}

/** A spread of meteors without randomness, so every build (and test) draws the same sky. */
export function meteorField(count: number): Meteor[] {
  return Array.from({ length: count }, (_, i) => ({
    left: (i * 37 + 11) % 100,
    duration: Math.round((1.6 + (i % 5) * 0.45) * 100) / 100,
    delay: -Math.round(((i * 0.73) % 3) * 100) / 100,
    still: 10 + ((i * 53) % 70),
  }));
}
