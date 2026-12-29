/**
 * Builds the seventeen reels in `public/reels/` from the raw vertical masters
 * in `../videos_raw/`.
 *
 *   node scripts/prepare-reels.mjs                 # every reel
 *   node scripts/prepare-reels.mjs --only reel-05,reel-06
 *   node scripts/prepare-reels.mjs --posters-only  # refresh posters from masters
 *
 * The raw folder lives next to the repo and is never published. Override it
 * with BM_RAW_DIR if the masters move. The two TEDx behind-the-scenes cuts sit
 * at the top of `videos_raw/`; the eleven TEDx talk reels live in
 * `videos_raw/tedx_talks/`. Every output is a web reel:
 *
 *   - 720×1280 (9:16), 30 fps, H.264 High, yuv420p, +faststart
 *   - CRF 27, preset slow — a few MB per reel instead of 17–155 MB
 *   - AAC 128 kbps stereo 48 kHz, two-pass loudness normalised to −14 LUFS
 *   - a 1080×1920 WebP poster grabbed from the master at a representative
 *     second (keeps the big 2×2 library tile crisp on high-density screens)
 *
 * Only stale `reel-XX` folders are cleared; the other slugs in `public/reels/`
 * are left alone (so `--only` can rebuild a subset). Requires ffmpeg + ffprobe
 * on PATH.
 */
import { execFile, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

const RAW = process.env.BM_RAW_DIR ?? resolve(process.cwd(), '../videos_raw');
const OUT = resolve(process.cwd(), 'public/reels');

/**
 * Slugs are stable ids shared with `lib/reels.ts`. `posterAt` is the second
 * where each poster frame is grabbed from the master.
 */
const REELS = [
  { slug: 'reel-01', source: 'فيديو 1.mp4', posterAt: 17 },
  { slug: 'reel-02', source: 'فيديو 2.mp4', posterAt: 6 },
  { slug: 'reel-03', source: 'نهائي.mp4', posterAt: 5 },
  { slug: 'reel-04', source: 'كواليس.mp4', posterAt: 2.2 },
  {
    slug: 'reel-05',
    source: 'Brain_Media_The_Team_Behind_The_Coverage_TEDx_Al_Falah_Youth_v2.mp4',
    posterAt: 4.4,
  },
  {
    slug: 'reel-06',
    source: 'Brain_Media_Behind_The_Lens_TEDx_Al_Falah_Youth_v3.mp4',
    posterAt: 4.6,
  },
  { slug: 'reel-07', source: 'tedx_talks/REELS_TALK_01_Hareth_Saeed_27s.mp4', posterAt: 1.2 },
  { slug: 'reel-08', source: 'tedx_talks/REELS_TALK_02_Paresh_Joshi_26s.mp4', posterAt: 1.2 },
  { slug: 'reel-09', source: 'tedx_talks/REELS_TALK_03_Vedant_Gupta_26s.mp4', posterAt: 1.2 },
  { slug: 'reel-10', source: 'tedx_talks/REELS_TALK_04_Leian_Saleh_Alali_27s.mp4', posterAt: 1.2 },
  { slug: 'reel-11', source: 'tedx_talks/REELS_TALK_05_Shamma_Al_Dhahouri_31s.mp4', posterAt: 1.2 },
  { slug: 'reel-12', source: 'tedx_talks/REELS_TALK_06_Eissa_Nader_Al_Hashemi_31s.mp4', posterAt: 1.2 },
  { slug: 'reel-13', source: 'tedx_talks/REELS_TALK_07_Hamad_Al_Ahbabi_32s.mp4', posterAt: 1.2 },
  { slug: 'reel-14', source: 'tedx_talks/REELS_TALK_08_Bhadhra_Vivek_31s.mp4', posterAt: 5.5 },
  { slug: 'reel-15', source: 'tedx_talks/REELS_TALK_09_Fatmah_Aljaberi_25s.mp4', posterAt: 1.2 },
  { slug: 'reel-16', source: 'tedx_talks/REELS_TALK_10A_Ayman_Albarout_34s.mp4', posterAt: 1.2 },
  { slug: 'reel-17', source: 'tedx_talks/REELS_TALK_10B_Abdalla_Al_Dhahouri_31s.mp4', posterAt: 1.2 },
];

const FIT = 'scale=720:1280:flags=lanczos,fps=30';
const LOUDNORM = 'loudnorm=I=-14:TP=-1.5:LRA=11';
const CRF = '27';
const AUDIO_BITRATE = '128k';

const onlyArg = process.argv.find((arg) => arg.startsWith('--only=')) ??
  (process.argv.includes('--only') ? `--only=${process.argv[process.argv.indexOf('--only') + 1] ?? ''}` : null);
const postersOnly = process.argv.includes('--posters-only');
const only = onlyArg
  ? onlyArg
      .slice('--only='.length)
      .split(',')
      .map((slug) => slug.trim())
      .filter(Boolean)
  : null;

if (only) {
  const known = new Set(REELS.map((reel) => reel.slug));
  const unknown = only.filter((slug) => !known.has(slug));
  if (unknown.length) {
    console.error(`Unknown reel slug(s): ${unknown.join(', ')}`);
    process.exit(1);
  }
}

const selected = only ? REELS.filter((reel) => only.includes(reel.slug)) : REELS;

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

const missing = selected.filter((reel) => !existsSync(join(RAW, reel.source)));
if (missing.length) {
  console.error(`Missing raw masters in ${RAW}:`);
  for (const reel of missing) console.error(`  - ${reel.source}`);
  process.exit(1);
}

// Remove only reel folders whose slug is no longer part of the catalogue.
// Everything else in public/reels/ (including slugs skipped via --only) stays.
await mkdir(OUT, { recursive: true });
const knownSlugs = new Set(REELS.map((reel) => reel.slug));
for (const entry of await readdir(OUT, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  if (!/^reel-\d+$/.test(entry.name)) continue;
  if (!knownSlugs.has(entry.name)) {
    await rm(join(OUT, entry.name), { recursive: true, force: true });
  }
}

let total = 0;

for (const reel of selected) {
  const source = join(RAW, reel.source);
  const dir = join(OUT, reel.slug);
  const video = join(dir, 'reel.mp4');
  const poster = join(dir, 'poster.webp');

  await mkdir(dir, { recursive: true });
  process.stdout.write(`${reel.slug.padEnd(8)} ← ${reel.source} … `);

  if (postersOnly && !existsSync(video)) {
    console.error(`\n${reel.slug} has no reel.mp4 yet — run a full encode first.`);
    process.exit(1);
  }

  if (!postersOnly) {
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
  }

  await run('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-ss', String(reel.posterAt),
    '-i', source,
    '-frames:v', '1',
    '-vf', 'scale=1080:1920:flags=lanczos:force_original_aspect_ratio=increase,crop=1080:1920',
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

console.log(
  `total ${(total / 1048576).toFixed(2)} MB · ${selected.length} reel${selected.length === 1 ? '' : 's'} written to public/reels/`,
);
