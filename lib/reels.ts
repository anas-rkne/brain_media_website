/**
 * The four reels under the production rail, in the order the dictionary keys
 * follow. The files live in `public/reels/` and are built by
 * `scripts/prepare-reels.mjs` from the vertical masters in `../videos_raw/`.
 *
 * This module owns the files only; the copy for each slug lives in the
 * dictionary.
 */
const ORDER = ['reel-01', 'reel-02', 'reel-03', 'reel-04'] as const;

export type ReelSlug = (typeof ORDER)[number];

export interface Reel {
  slug: ReelSlug;
  /** 720×1280, 30 fps, H.264 + AAC — built by scripts/prepare-reels.mjs. */
  video: string;
  /** Same frame, webp, shown until the reel is played. */
  poster: string;
  width: number;
  height: number;
}

export const REELS: readonly Reel[] = ORDER.map((slug) => ({
  slug,
  video: `/reels/${slug}/reel.mp4`,
  poster: `/reels/${slug}/poster.webp`,
  width: 720,
  height: 1280,
}));
