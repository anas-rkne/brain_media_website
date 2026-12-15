/**
 * The seven loops on the production rail, in the order they pass the gate.
 *
 * The files live in `public/reels/` and are built by `scripts/prepare-reels.mjs`
 * from the company portfolio — every loop is 720×900 (4:5), silent and 6–7
 * seconds long, so the rail can butt them together without a single gap.
 *
 * Only the paths and the real loop length live here. The words live in the
 * dictionary, keyed by these slugs, so the rail stays a pure data render.
 */
export const PRODUCTION_REELS = [
  { slug: 'restaurants', duration: 7 },
  { slug: 'cafes', duration: 7 },
  { slug: 'chocolate', duration: 7 },
  { slug: 'brands', duration: 7 },
  { slug: 'hospitality', duration: 6 },
  { slug: 'corporate', duration: 7 },
  { slug: 'reels', duration: 6 },
] as const;

export type ProductionSlug = (typeof PRODUCTION_REELS)[number]['slug'];

export interface ProductionReel {
  slug: ProductionSlug;
  /** 4:5 silent loop, already cut and compressed. */
  video: string;
  /** The same frame as a still, shown everywhere the loop is not playing. */
  poster: string;
  /** Loop length in seconds — read from the file, not guessed. */
  duration: number;
}

export const PRODUCTION_RAIL: readonly ProductionReel[] = PRODUCTION_REELS.map(
  (reel) => ({
    ...reel,
    video: `/reels/${reel.slug}/loop.mp4`,
    poster: `/reels/${reel.slug}/poster.webp`,
  }),
);

/** Every loop is cut to the same frame, so one ratio describes the whole rail. */
export const REEL_WIDTH = 720;
export const REEL_HEIGHT = 900;
