/**
 * Builds the four production reels in `public/reels/` from the raw vertical
 * masters in `../videos_raw/`.
 *
 *   node scripts/prepare-reels.mjs
 *
 * The raw folder lives next to the repo and is never published. Override it
 * with BM_RAW_DIR if the masters move. Every output is a web reel:
 *
 *   - 720×1280 (9:16), 30 fps, H.264 High, yuv420p, +faststart
 *   - CRF 27, preset slow — a few MB per reel instead of 17–155 MB
 *   - AAC 128 kbps stereo 48 kHz, two-pass loudness normalised to −14 LUFS
 *   - a 720×1280 WebP poster picked from a representative frame
 *
 * Requires ffmpeg + ffprobe on PATH.
 */
import { execFile, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, rm, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

const RAW = process.env.BM_RAW_DIR ?? resolve(process.cwd(), '../videos_raw');
const OUT = resolve(process.cwd(), 'public/reels');

/** Order here is the order the rail passes the gate. */
const REELS = [
  { slug: 'reel-01', source: 'فيديو 1.mp4', posterAt: 17 },
  { slug: 'reel-02', source: 'فيديو 2.mp4', posterAt: 6 },
  { slug: 'reel-03', source: 'نهائي.mp4', posterAt: 5 },
  { slug: 'reel-04', source: 'كواليس.mp4', posterAt: 2.2 },
];

const FIT = 'scale=720:1280:flags=lanczos,fps=30';
const LOUDNORM = 'loudnorm=I=-14:TP=-1.5:LRA=11';
const CRF = '27';
const AUDIO_BITRATE = '128k';

async function probeDuration(file) {
  const { stdout } = await run('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    file,
  ]);
  return Number.parseFloat(stdout.trim());
}

/**
 * Two-pass loudness normalisation: measure the source, then feed the measured
 * values back so the linear gain is applied without pumping the dialogue.
 */
function loudnormFilter(source) {
  const res = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-nostats',
      '-i', source,
      '-vn',
      '-af', `${LOUDNORM}:print_format=json`,
      '-f', 'null',
      '-',
    ],
    { encoding: 'utf8' },
  );
  const stderr = res.stderr ?? '';
  const match = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  if (!match) throw new Error(`loudnorm measurement failed for ${source}`);

  const measured = JSON.parse(match[0]);
  return [
    LOUDNORM,
    `measured_I=${measured.input_i}`,
    `measured_TP=${measured.input_tp}`,
    `measured_LRA=${measured.input_lra}`,
    `measured_thresh=${measured.input_thresh}`,
    `offset=${measured.target_offset}`,
    'linear=true',
    'print_format=summary',
  ].join(':');
}

const missing = REELS.filter((reel) => !existsSync(join(RAW, reel.source)));
if (missing.length) {
  console.error(`Missing raw masters in ${RAW}:`);
  for (const reel of missing) console.error(`  - ${reel.source}`);
  process.exit(1);
}

// Rebuild the folder from scratch so no stale reel slugs survive.
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

let total = 0;

for (const reel of REELS) {
  const source = join(RAW, reel.source);
  const dir = join(OUT, reel.slug);
  const video = join(dir, 'reel.mp4');
  const poster = join(dir, 'poster.webp');

  await mkdir(dir, { recursive: true });
  process.stdout.write(`${reel.slug.padEnd(8)} ← ${reel.source} … `);

  const audioFilter = loudnormFilter(source);

  await run(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-i', source,
      '-vf', FIT,
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', CRF,
      '-profile:v', 'high',
      '-pix_fmt', 'yuv420p',
      '-g', '60',
      '-af', audioFilter,
      '-c:a', 'aac',
      '-b:a', AUDIO_BITRATE,
      '-ac', '2',
      '-ar', '48000',
      '-map', '0:v:0',
      '-map', '0:a:0',
      '-movflags', '+faststart',
      video,
    ],
    { maxBuffer: 16 * 1024 * 1024 },
  );

  await run('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-ss', String(reel.posterAt),
    '-i', video,
    '-frames:v', '1',
    '-c:v', 'libwebp',
    '-quality', '80',
    poster,
  ]);

  const v = await stat(video);
  const p = await stat(poster);
  const duration = await probeDuration(video);
  total += v.size + p.size;

  console.log(
    `${(v.size / 1048576).toFixed(2)} MB · ${(p.size / 1024).toFixed(0)} KB poster · ${duration.toFixed(2)}s`,
  );
}

console.log(`total ${(total / 1048576).toFixed(2)} MB in public/reels/`);
