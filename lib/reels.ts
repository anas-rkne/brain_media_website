/**
 * The reel catalogue — every vertical film the studio cuts and hosts itself.
 *
 * The files live in `public/reels/<slug>/` and are built by
 * `scripts/prepare-reels.mjs` from the vertical 9:16 masters in
 * `../videos_raw/`. Every reel is 720×1280, 30 fps, H.264 High with AAC stereo
 * normalised to −14 LUFS and a WebP poster.
 *
 * The array order is the order the library displays: TEDx talks first, then
 * the behind-the-scenes cuts, then the brand reels. Slugs are stable ids — the
 * homepage rail picks seven of them in `lib/production.ts`, the event case
 * takes every TEDx reel, and the copy for each slug lives in the dictionary.
 */
const CATALOGUE = [
  /* TEDx Al Falah Youth — talks, in the order the speakers took the stage. */
  { slug: 'reel-07', collection: 'talks', duration: 27 },
  { slug: 'reel-08', collection: 'talks', duration: 26 },
  { slug: 'reel-09', collection: 'talks', duration: 26 },
  { slug: 'reel-10', collection: 'talks', duration: 27 },
  { slug: 'reel-11', collection: 'talks', duration: 31 },
  { slug: 'reel-12', collection: 'talks', duration: 31 },
  { slug: 'reel-13', collection: 'talks', duration: 32 },
  { slug: 'reel-14', collection: 'talks', duration: 31 },
  { slug: 'reel-15', collection: 'talks', duration: 25 },
  { slug: 'reel-16', collection: 'talks', duration: 34 },
  { slug: 'reel-17', collection: 'talks', duration: 31 },
  /* TEDx Al Falah Youth — behind the scenes. */
  { slug: 'reel-05', collection: 'bts', duration: 16 },
  { slug: 'reel-06', collection: 'bts', duration: 17 },
  /* Brand reels — the original four production cuts. */
  { slug: 'reel-01', collection: 'brand', duration: 35 },
  { slug: 'reel-02', collection: 'brand', duration: 35 },
  { slug: 'reel-03', collection: 'brand', duration: 33 },
  { slug: 'reel-04', collection: 'brand', duration: 8 },
] as const;

export type ReelSlug = (typeof CATALOGUE)[number]['slug'];

export const REEL_COLLECTIONS = ['talks', 'bts', 'brand'] as const;

export type ReelCollection = (typeof REEL_COLLECTIONS)[number];

export interface Reel {
  slug: ReelSlug;
  collection: ReelCollection;
  /** Length in whole seconds — read from the encoded file, not guessed. */
  duration: number;
  /** 720×1280, 30 fps, H.264 + AAC — built by scripts/prepare-reels.mjs. */
  video: string;
  /** Same frame, webp, shown until the reel is played. */
  poster: string;
  width: number;
  height: number;
}

export const REELS: readonly Reel[] = CATALOGUE.map((reel) => ({
  slug: reel.slug,
  collection: reel.collection,
  duration: reel.duration,
  video: `/reels/${reel.slug}/reel.mp4`,
  poster: `/reels/${reel.slug}/poster.webp`,
  width: 720,
  height: 1280,
}));

/** Both TEDx collections — the reels that belong to the event case page. */
export const TEDX_REELS: readonly Reel[] = REELS.filter(
  (reel) => reel.collection !== 'brand',
);

/** Minimal dictionary slice the catalogue needs to become display-ready. */
export interface ReelCopySource {
  items: Readonly<Record<ReelSlug, { title: string; meta: string }>>;
}

/** A reel resolved against one locale's dictionary, ready for the wall. */
export interface ReelView {
  slug: ReelSlug;
  title: string;
  meta: string;
  collection: ReelCollection;
  duration: number;
  video: string;
  poster: string;
  width: number;
  height: number;
}

export function toReelViews(reels: readonly Reel[], copy: ReelCopySource): ReelView[] {
  return reels.map((reel) => {
    const line = copy.items[reel.slug];

    return {
      slug: reel.slug,
      title: line.title,
      meta: line.meta,
      collection: reel.collection,
      duration: reel.duration,
      video: reel.video,
      poster: reel.poster,
      width: reel.width,
      height: reel.height,
    };
  });
}

/** `27` → `00:27`, the same clock the production rail prints. */
export function formatReelDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  return `${String(minutes).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
