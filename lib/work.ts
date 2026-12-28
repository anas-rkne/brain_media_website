import manifest from '@/docs/work/manifest.json';
import { WORK_VIDEOS, type WorkVideo } from './work-media';

/**
 * The six projects on the homepage, in reading order.
 *
 * This is a curated list, not `featured: true` filtered: the selection is an
 * editorial decision (six sectors, six different kinds of deliverable), so it
 * is written down instead of computed. The copy for each slug lives in the
 * dictionary; this file owns the pictures, the optional film and their
 * intrinsic sizes.
 *
 * The section crops every cover to fill a rounded 16:9 card, so the file
 * sizes below are only used to reserve the box and pick a srcset candidate.
 * Projects with a `video` play the film muted on loop in place of the cover.
 */
const ORDER = [
  'shahe',
  'tedx-alfalah-event',
  '3weeq-web',
  'crumbs',
  'tedx-alfalah',
  'ultra-car-care',
] as const;

export type WorkSlug = (typeof ORDER)[number];

export interface WorkCover {
  /** 512px-wide crop, for phones. */
  src: string;
  /** Full-width crop, for everything above ~600px. */
  srcLarge: string;
  /** Intrinsic size of `src`, so the browser can reserve the box. */
  width: number;
  height: number;
  /** Intrinsic size of `srcLarge`, for the wide slot and the case pages. */
  widthLarge: number;
  heightLarge: number;
  /**
   * Covers are 4:5 except the two screenshots (1.44); the flag records the
   * source shape, while the card itself always crops to its own ratio.
   */
  shape: 'portrait' | 'landscape';
}

export interface WorkProject {
  slug: WorkSlug;
  cover: WorkCover;
  /** Optional silent looping film shown in the card instead of the cover. */
  video: WorkVideo | null;
  /** Only set for projects that actually have a live site. */
  website: string | null;
}

/**
 * Editorial cover swaps: the homepage sometimes shows a different image than
 * the case page's cover. Keys use the same src/srcLarge/wxh contract.
 */
const COVER_OVERRIDES: Partial<Record<WorkSlug, WorkCover>> = {
  'ultra-car-care': {
    src: '/work/ultra-car-care/03-1400.webp',
    width: 1080,
    height: 1350,
    srcLarge: '/work/ultra-car-care/03-1400.webp',
    widthLarge: 1080,
    heightLarge: 1350,
    shape: 'portrait',
  },
};

export const WORK_PROJECTS: readonly WorkProject[] = ORDER.map((slug) => {
  const project = manifest.projects.find((entry) => entry.slug === slug);

  if (!project) {
    throw new Error(`[work] "${slug}" is in the order but missing from the manifest`);
  }

  const { cover, website } = project;

  const resolvedCover = COVER_OVERRIDES[slug] ?? {
    src: cover.src,
    srcLarge: cover.srcLarge,
    width: cover.width,
    height: cover.height,
    widthLarge: cover.widthLarge,
    heightLarge: cover.heightLarge,
    shape: cover.width < cover.height ? 'portrait' : 'landscape',
  };

  return {
    slug,
    website: website ?? null,
    cover: resolvedCover,
    video: WORK_VIDEOS[slug] ?? null,
  };
});
