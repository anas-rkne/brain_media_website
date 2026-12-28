/**
 * Optional motion and cross-links layered on top of the work archive.
 *
 * The manifest stays the source of truth for images and facts; nothing here
 * touches it.
 *
 *   - WORK_VIDEOS gives a project a silent, looping 16:9 film. The homepage
 *     card and the case-page hero both play it without sound (`recap.mp4` is
 *     encoded with no audio track at all), resting on its first-frame poster
 *     for reduced-motion visitors. Files live under `public/work/<slug>/`.
 *   - WORK_COMPANIONS pairs two case pages that belong to the same client or
 *     event, so each renders a card pointing at the other under its gallery.
 */
export interface WorkVideo {
  /** Web encode: 1280×720, 30 fps, H.264 High, yuv420p, no audio, +faststart. */
  src: string;
  /** 1280×720 WebP still of the opening frame. */
  poster: string;
  width: number;
  height: number;
  /** Length in whole seconds, for structured data. */
  duration: number;
  /** ISO date the film was published (event day, 19 Dec 2026). */
  date: string;
}

export const WORK_VIDEOS: Readonly<Record<string, WorkVideo>> = {
  'tedx-alfalah-event': {
    src: '/work/tedx-alfalah-event/recap.mp4',
    poster: '/work/tedx-alfalah-event/recap-poster.webp',
    width: 1280,
    height: 720,
    duration: 31,
    date: '2026-12-19',
  },
};

/** Symmetric partner links: each slug points at the case card shown on its page. */
export const WORK_COMPANIONS: Readonly<Record<string, string>> = {
  'tedx-alfalah-event': 'tedx-alfalah',
  'tedx-alfalah': 'tedx-alfalah-event',
};
