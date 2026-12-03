/**
 * The site cat: states, timing and personality.
 * Tweak these numbers to change how restless, sleepy or curious it is.
 */

export type CatState = 'walking' | 'idle' | 'sitting' | 'grooming' | 'loafing' | 'sleeping' | 'stretching' | 'jumping'

export type RestState = Exclude<CatState, 'walking' | 'jumping'>

export type CatPose = 'stand' | 'sit' | 'loaf' | 'sleep' | 'stretch'

export const POSE_FOR_STATE: Record<CatState, CatPose> = {
  walking: 'stand',
  idle: 'stand',
  jumping: 'stand',
  sitting: 'sit',
  grooming: 'sit',
  loafing: 'loaf',
  sleeping: 'sleep',
  stretching: 'stretch',
}

export const CAT = {
  /** Rendered size in CSS px (the drawing is 120 x 90 units) */
  width: 96,
  height: 72,
  /** Gap kept from the left and right screen edges */
  edge: 16,

  /** Speeds in px per second */
  walkSpeed: 80,
  trotSpeed: 150,
  curiousSpeed: 130,

  /** Chance of getting up to walk each time a rest ends */
  walkChance: 0.6,
  /** A walk covers at least this share of the screen width (up to the far edge) */
  minWalkShare: 0.35,
  /** Chance a walk is a quick trot */
  trotChance: 0.22,

  /** Seconds of resting in total before a nap becomes likely */
  sleepAfterRestSec: 50,
  /** A cursor closer than this wakes the cat up (px) */
  wakeDistance: 170,
  /** Moving the cursor within this many px of the bottom makes the cat come over */
  curiousZone: 150,
  /** Seconds between curious walks */
  curiousCooldownSec: 3,

  /** Click jump */
  jumpVelocity: -300,
  gravity: 900,
  meowMs: 1400,

  /** How long each resting state lasts, [min, max] seconds */
  durations: {
    idle: [1.6, 3],
    sitting: [3, 6],
    grooming: [2.6, 4.2],
    loafing: [4, 7],
    sleeping: [10, 18],
    stretching: [1.9, 1.9],
  } satisfies Record<RestState, [number, number]>,
}
