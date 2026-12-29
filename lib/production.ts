/**
 * The seven reels on the production rail, in the order they pass the gate.
 *
 * Every reel comes from the shared catalogue in `lib/reels.ts`: the files live
 * in `public/reels/`, built by `scripts/prepare-reels.mjs` from the vertical
 * 9:16 masters in `../videos_raw/`. Reels stay unloaded until the visitor
 * presses a card's play control, then play once with sound.
 *
 * Only the paths and the real reel length live here. The words live in the
 * dictionary, keyed by these slugs, so the rail stays a pure data render.
 */
import { REELS } from './reels';

/*
 * The order is deliberate: a TEDx talk, a brand cut and a behind-the-scenes
 * cut take turns around the ring, so no two neighbours share the same look
 * (red stage next to red stage) and any five-card view shows all three kinds.
 */
export const PRODUCTION_SLUGS = [
  'reel-07',
  'reel-03',
  'reel-08',
  'reel-05',
  'reel-09',
  'reel-04',
  'reel-06',
] as const;

export type ProductionSlug = (typeof PRODUCTION_SLUGS)[number];

export interface ProductionReel {
  slug: ProductionSlug;
  /** 9:16 web reel, already cut and compressed. */
  video: string;
  /** The same frame as a still, shown everywhere the reel is not playing. */
  poster: string;
  /** Reel length in seconds — read from the file, not guessed. */
  duration: number;
}

export const PRODUCTION_RAIL: readonly ProductionReel[] = PRODUCTION_SLUGS.map((slug) => {
  const reel = REELS.find((item) => item.slug === slug);
  if (!reel) throw new Error(`Unknown production reel: ${slug}`);

  return {
    slug,
    video: reel.video,
    poster: reel.poster,
    duration: reel.duration,
  };
});

/** Every reel is cut to the same frame, so one ratio describes the whole rail. */
export const REEL_WIDTH = 720;
export const REEL_HEIGHT = 1280;
