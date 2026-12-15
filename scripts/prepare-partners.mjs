/**
 * Prepares the partner logo wall.
 *
 * Source artwork lives in `docs/Our partners` (client exports, many of them
 * 4500×4500 canvases with a lot of empty margin). Shipping those raw would
 * mean ~12 MB, so this script trims the empty border, fits each mark into a
 * 300×104 box (2× its rendered size), and normalises every logo to a white
 * silhouette so the dark page gets one consistent, monochrome wall.
 *
 * The silhouette is derived from luminance: opaque pixels keep their shape,
 * dark artwork becomes fully opaque white, white artwork keeps its alpha,
 * and white backgrounds turn transparent.
 *
 *   node scripts/prepare-partners.mjs
 */
import { readdirSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const SOURCE = 'docs/Our partners';
const OUT = 'public/assets/partners';
const MANIFEST = 'content/partners-logos.json';
const IMAGE = /\.(png|jpe?g|webp)$/i;

const luminance = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

const files = readdirSync(SOURCE)
  .filter((file) => IMAGE.test(file))
  .sort((a, b) => a.localeCompare(b, 'en'));

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const manifest = [];

for (const [index, file] of files.entries()) {
  const name = `p${String(index + 1).padStart(2, '0')}.webp`;
  const path = join(SOURCE, file);

  // Trim first, then let sharp fit the *trimmed* mark inside the 300×104 box.
  // Measuring before the trim would size every logo from its original canvas
  // and distort non-square marks; `fit: 'inside'` keeps the aspect ratio.
  const { data, info } = await sharp(path)
    .trim({ threshold: 12 })
    .resize({ width: 300, height: 104, fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;

  // Decide how to flatten the mark: opaque exports need their white page
  // knocked out; transparent white artwork must keep its own alpha.
  let opaque = 0;
  let lumSum = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 64) continue;
    opaque += 1;
    lumSum += luminance(data[i], data[i + 1], data[i + 2]);
  }
  const coverage = opaque / (width * height);
  const meanLum = opaque ? lumSum / opaque : 0;
  const whiteArt = coverage < 0.95 && meanLum > 0.85;

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255;
    const ink = Math.min(1, (1 - luminance(data[i], data[i + 1], data[i + 2])) * 1.25);
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = Math.round(alpha * (whiteArt ? 1 : ink) * 255);
  }

  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(join(OUT, name));

  manifest.push({ src: `/assets/partners/${name}`, width, height, source: file });
}

writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${manifest.length} logos written to ${OUT}`);
