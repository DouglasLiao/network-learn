/**
 * Where the reader is, in stops: 0 is the start of the intro, 1.5 the middle of lesson 1.
 * Kept in a ref, outside React state, because it changes on every scroll tick.
 */
export type Journey = {
  /** Set by scrolling. */
  target: number;
  /** Eased towards the target on every frame; everything in the scene reads this one. */
  position: number;
  reducedMotion: boolean;
};
