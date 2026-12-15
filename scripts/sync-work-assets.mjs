#!/usr/bin/env node
/**
 * Copies the work archive from `docs/work` (the source of truth) into
 * `public/work`, where Next can serve it.
 *
 * The manifest already carries the exact file list, so this script uses it as
 * the contract: every cover and every gallery frame must exist before the
 * build. It only copies bytes — the images are already exported as WebP at the
 * sizes the page asks for, so there is no image pipeline to run here.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const docsDir = join(root, 'docs', 'work');
const publicDir = join(root, 'public', 'work');
const manifest = JSON.parse(readFileSync(join(docsDir, 'manifest.json'), 'utf8'));

let copied = 0;
let skipped = 0;
let bytes = 0;
const missing = [];

for (const project of manifest.projects) {
  const sourceDir = join(docsDir, project.slug);
  const targetDir = join(publicDir, project.slug);

  if (!existsSync(sourceDir)) {
    missing.push(`${project.slug}/ (directory)`);
    continue;
  }

  mkdirSync(targetDir, { recursive: true });

  const expected = [project.cover.src, project.cover.srcLarge, ...project.gallery.map((image) => image.src)]
    .map((src) => src.replace(`/work/${project.slug}/`, ''));

  const available = new Set(
    readdirSync(sourceDir, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name),
  );

  for (const file of expected) {
    if (!available.has(file)) {
      missing.push(`${project.slug}/${file}`);
      continue;
    }

    const source = join(sourceDir, file);
    const target = join(targetDir, file);
    const size = statSync(source).size;

    if (existsSync(target) && statSync(target).size === size) {
      skipped += 1;
      continue;
    }

    copyFileSync(source, target);
    copied += 1;
    bytes += size;
  }
}

const expectedCount = manifest.projects.reduce(
  (total, project) => total + 2 + project.gallery.length,
  0,
);

console.log(
  `work assets: ${manifest.projects.length} projects, ${expectedCount} files expected, ` +
    `${copied} copied (${(bytes / 1024 / 1024).toFixed(1)} MB), ${skipped} already current`,
);

if (missing.length) {
  console.error(`missing ${missing.length} file(s):`);
  for (const file of missing) console.error(`  - ${file}`);
  process.exitCode = 1;
}
