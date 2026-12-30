/**
 * Builds the work-case films that live beside the work archive.
 *
 *   node scripts/prepare-work-videos.mjs
 *
 * Masters live in `../videos_raw/` (override with BM_RAW_DIR). The case films
 * are decorative silent loops, exactly like the TEDx desktop recap: H.264
 * High, yuv420p, 30 fps, no audio track, `+faststart`, with a WebP poster.
 *
 *   - TEDx mobile: the 1080×1080 square cut used on phones (`recap-mobile.mp4`).
 *   - Hikayat Shahi (`shahe`): the 16:9 landscape film (`recap.mp4`).
 *
 * The existing 16:9 TEDx desktop recap (`tedx-alfalah-event/recap.mp4`) is
 * left untouched. Requires ffmpeg on PATH.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const RAW = process.env.BM_RAW_DIR ?? '../videos_raw';
const OUT = 'public/work';
const CRF = 26;
const FPS = 30;

const FILMS = [
  {
    label: 'TEDx mobile',
    source: join(RAW, 'تيديكس 1080.mp4'),
    dir: 'tedx-alfalah-event',
    video: 'recap-mobile.mp4',
    poster: 'recap-mobile-poster.webp',
    width: 720,
    height: 720,
    posterAt: 0.2,
  },
  {
    label: 'Hikayat Shahi',
    source: join(RAW, 'حكاية شاهي عرضي .mp4'),
    dir: 'shahe',
    video: 'recap.mp4',
    poster: 'recap-poster.webp',
    width: 1280,
    height: 720,
    posterAt: 1.0,
  },
];

for (const film of FILMS) {
  const dir = join(OUT, film.dir);
  const video = join(dir, film.video);
  const poster = join(dir, film.poster);
  mkdirSync(dir, { recursive: true });
  process.stdout.write(`${film.label.padEnd(12)} ← ${film.source} … `);

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-i', film.source,
      '-vf', `scale=${film.width}:${film.height}:flags=lanczos,fps=${FPS},format=yuv420p`,
      '-an',
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', String(CRF),
      '-profile:v', 'high',
      '-pix_fmt', 'yuv420p',
      '-g', '60',
      '-movflags', '+faststart',
      video,
    ],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  );

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-ss', String(film.posterAt),
      '-i', film.source,
      '-frames:v', '1',
      '-vf', `scale=${film.width}:${film.height}:flags=lanczos`,
      '-c:v', 'libwebp',
      '-quality', '82',
      poster,
    ],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  );

  const v = statSync(video);
  const p = statSync(poster);
  console.log(`${(v.size / 1048576).toFixed(2)} MB · ${(p.size / 1024).toFixed(0)} KB poster`);
}
