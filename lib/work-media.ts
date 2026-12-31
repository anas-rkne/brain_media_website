/**
 * Optional motion and cross-links layered on top of the work archive.
 *
 * The manifest stays the source of truth for images and facts; nothing here
 * touches it.
 *
 *   - WORK_VIDEOS gives a project a silent, looping film. The homepage card
 *     and the case-page hero both play it without sound (every file is
 *     encoded with no audio track at all), resting on its first-frame poster
 *     for reduced-motion visitors. Files live under `public/work/<slug>/`.
 *     A project can carry an optional `mobile` cut (selected at ≤767px) when
 *     the phone film has its own shape, like TEDx's square mobile recap.
 *   - WORK_COMPANIONS pairs two case pages that belong to the same client or
 *     event, so each renders a card pointing at the other under its gallery.
 */
export interface WorkVideoSource {
  /** Web encode: H.264 High, yuv420p, 30 fps, no audio, +faststart. */
  src: string;
  /** WebP still of the opening frame, same aspect as the film. */
  poster: string;
  width: number;
  height: number;
}

export interface WorkVideo extends WorkVideoSource {
  /** Length in whole seconds, for structured data. */
  duration: number;
  /** ISO date the film was published. */
  date: string;
  /** Optional phone cut shown in place of the desktop film at ≤767px. */
  mobile?: WorkVideoSource;
}

export const WORK_VIDEOS: Readonly<Record<string, WorkVideo>> = {
  'tedx-alfalah-event': {
    src: '/work/tedx-alfalah-event/recap.mp4',
    poster: '/work/tedx-alfalah-event/recap-poster.webp',
    width: 1280,
    height: 720,
    duration: 31,
    date: '2026-12-19',
    mobile: {
      src: '/work/tedx-alfalah-event/recap-mobile.mp4',
      poster: '/work/tedx-alfalah-event/recap-mobile-poster.webp',
      width: 720,
      height: 720,
    },
  },
  shahe: {
    src: '/work/shahe/recap.mp4',
    poster: '/work/shahe/recap-poster.webp',
    width: 1280,
    height: 720,
    duration: 30,
    date: '2026-12-30',
  },
  '3weeq-web': {
    src: '/work/3weeq-web/recap.mp4',
    poster: '/work/3weeq-web/recap-poster.webp',
    width: 1600,
    height: 900,
    duration: 37,
    date: '2026-12-31',
  },
};

/** Symmetric partner links: each slug points at the case card shown on its page. */
export const WORK_COMPANIONS: Readonly<Record<string, string>> = {
  'tedx-alfalah-event': 'tedx-alfalah',
  'tedx-alfalah': 'tedx-alfalah-event',
};
