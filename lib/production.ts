/**
 * The four reels on the production rail, in the order they pass the gate.
 *
 * The files live in `public/reels/` and are built by `scripts/prepare-reels.mjs`
 * from the vertical 9:16 masters in `../videos_raw/`. Every reel is 720×1280,
 * 30 fps, H.264 with AAC stereo and loudness normalised to −14 LUFS. Reels
 * stay unloaded until the visitor presses a card's play control, then play
 * once with sound.
 *
 * Only the paths and the real reel length live here. The words live in the
 * dictionary, keyed by these slugs, so the rail stays a pure data render.
 */
export const PRODUCTION_REELS = [
  { slug: 'reel-01', duration: 35 },
  { slug: 'reel-02', duration: 35 },
  { slug: 'reel-03', duration: 33 },
  { slug: 'reel-04', duration: 8 },
] as const;

export type ProductionSlug = (typeof PRODUCTION_REELS)[number]['slug'];

export interface ProductionReel {
  slug: ProductionSlug;
  /** 9:16 web reel, already cut and compressed. */
  video: string;
  /** The same frame as a still, shown everywhere the reel is not playing. */
  poster: string;
  /** Reel length in seconds — read from the file, not guessed. */
  duration: number;
}

export const PRODUCTION_RAIL: readonly ProductionReel[] = PRODUCTION_REELS.map(
  (reel) => ({
    ...reel,
    video: `/reels/${reel.slug}/reel.mp4`,
    poster: `/reels/${reel.slug}/poster.webp`,
  }),
);

/** Every reel is cut to the same frame, so one ratio describes the whole rail. */
export const REEL_WIDTH = 720;
export const REEL_HEIGHT = 1280;
