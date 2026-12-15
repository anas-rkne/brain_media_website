/**
 * Builds the seven loops in `public/reels/` from the company portfolio
 * (docs/Brain Media Portfolio 2026-2027.pdf).
 *
 * The portfolio embeds one Google Drive link per clip; the ids below are those
 * links. Nothing is committed but the finished 4:5 loop and its poster, so the
 * repo stays small and the pipeline stays reproducible:
 *
 *   node scripts/prepare-reels.mjs           # build what is missing
 *   node scripts/prepare-reels.mjs --force   # rebuild everything
 *
 * Sources are cached in the OS temp directory; delete that folder to re-pull.
 * Requires ffmpeg on PATH.
 */
import { execFile } from 'node:child_process';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const force = process.argv.includes('--force');

const OUT = 'public/reels';
const CACHE = join(tmpdir(), 'bm-reels-src');

/**
 * One clip per portfolio section. Every pick is vertical, 6–20s and quiet,
 * because the rail plays them muted and a landscape crop into 4:5 would eat
 * the subject.
 */
const REELS = [
  {
    slug: 'restaurants',
    project: 'Angelina',
    id: '1LyhFWbD4b9u1rzXseWF0TMajSKPP47nQ',
    start: 0.6,
    duration: 7,
  },
  {
    slug: 'cafes',
    project: 'The Uncommon',
    id: '1NQ3xQzcsqv22sNhUBFhJeGZjcKoAspMw',
    start: 1.2,
    duration: 7,
  },
  {
    slug: 'chocolate',
    project: 'Ganache',
    id: '1NbzM4a16T6mPwrH6cqsBLm-dNtFJrHRD',
    start: 2.4,
    duration: 7,
  },
  {
    slug: 'brands',
    project: 'Golden Pro',
    id: '11BkNFtn6MINkC1cQ7kD8LE_3rel9isIW',
    start: 2.0,
    duration: 7,
  },
  {
    slug: 'hospitality',
    project: 'Padel Zone',
    id: '1-J2_3dgrX7qsQSRlDiiLhHCHH28Mtx3m',
    start: 0,
    duration: 6,
  },
  {
    slug: 'corporate',
    project: 'Emirates NBD',
    id: '1sd9cH1YIjAz5AcaevKfrQHwVkjwY3A1s',
    start: 1.6,
    duration: 7,
  },
  {
    slug: 'reels',
    project: 'Reels Selection',
    id: '1atcksku3zGHRs0bwnMrn00yqDSmd1V8V',
    start: 0,
    duration: 6,
  },
];

/** 4:5 at 720 wide — big enough for the desktop arc, cheap enough to loop. */
const FIT = 'scale=720:900:force_original_aspect_ratio=increase,crop=720:900';

async function exists(file) {
  try {
    const info = await stat(file);
    return info.size > 1024;
  } catch {
    return false;
  }
}

async function download(id, file) {
  if (await exists(file)) return;
  process.stdout.write(`  download ${id} `);
  const url = `https://drive.usercontent.google.com/download?id=${id}&export=download`;
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) throw new Error(`Drive answered ${response.status} for ${id}`);

  const length = Number(response.headers.get('content-length') ?? 0);
  if (length && length < 100_000) {
    throw new Error(`Drive returned ${length} bytes for ${id} — file is not public`);
  }

  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  process.stdout.write(`${((await stat(file)).size / 1048576).toFixed(1)} MB\n`);
}

async function build(reel) {
  const dir = join(OUT, reel.slug);
  const video = join(dir, 'loop.mp4');
  const poster = join(dir, 'poster.webp');

  if (!force && (await exists(video)) && (await exists(poster))) {
    console.log(`${reel.slug.padEnd(12)} cached`);
    return;
  }

  await mkdir(dir, { recursive: true });

  const source = join(CACHE, `${reel.slug}.mp4`);
  await download(reel.id, source);

  await run('ffmpeg', [
    '-y',
    '-ss', String(reel.start),
    '-i', source,
    '-t', String(reel.duration),
    '-vf', FIT,
    '-an',
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', '30',
    '-profile:v', 'main',
    '-pix_fmt', 'yuv420p',
    '-g', '60',
    '-movflags', '+faststart',
    video,
  ]);

  await run('ffmpeg', [
    '-y',
    '-ss', String(reel.start + 0.8),
    '-i', source,
    '-frames:v', '1',
    '-vf', FIT,
    '-c:v', 'libwebp',
    '-quality', '82',
    poster,
  ]);

  const v = await stat(video);
  const p = await stat(poster);
  console.log(
    `${reel.slug.padEnd(12)} ${(v.size / 1024).toFixed(0)} KB loop · ${(p.size / 1024).toFixed(0)} KB poster`,
  );
}

await mkdir(CACHE, { recursive: true });
for (const reel of REELS) await build(reel);

const total = await Promise.all(
  REELS.flatMap((reel) => [
    stat(join(OUT, reel.slug, 'loop.mp4')),
    stat(join(OUT, reel.slug, 'poster.webp')),
  ]),
);
console.log(`total ${(total.reduce((sum, f) => sum + f.size, 0) / 1048576).toFixed(2)} MB`);
