/**
 * The seven loops under the intro statement — one per section of the company
 * portfolio deck (`docs/Brain Media Portfolio 2026-2027.pdf`).
 *
 * The deck runs to nine sections; two of them (menu photography, website
 * photography) have no video at all, so they are not here.
 *
 * Order is editorial and matches the deck's own numbering. The copy for each
 * slug lives in the dictionary; this file only owns the files.
 */
const ORDER = [
  'restaurants',
  'cafes',
  'chocolate',
  'brands',
  'hospitality',
  'corporate',
  'reels',
] as const;

export type ReelSlug = (typeof ORDER)[number];

export interface Reel {
  slug: ReelSlug;
  /** 720×900, muted, ~7s, no audio track — built by scripts/prepare-reels.mjs. */
  video: string;
  /** Same frame, webp, shown until the loop is allowed to start. */
  poster: string;
  width: number;
  height: number;
}

export const REELS: readonly Reel[] = ORDER.map((slug) => ({
  slug,
  video: `/reels/${slug}/loop.mp4`,
  poster: `/reels/${slug}/poster.webp`,
  width: 720,
  height: 900,
}));
